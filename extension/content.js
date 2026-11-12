// Anki Voice Coach – content script for the AnkiWeb study page.
// Reads the card, listens to your spoken answer, asks Claude (via the
// background worker) for a rating and presses Again/Hard/Good/Easy for you.
(() => {
  if (window.__ankiVoiceCoachLoaded) return;
  window.__ankiVoiceCoachLoaded = true;

  // ---------------------------------------------------------------- settings
  let settings = {
    lang: "de-DE",
    autoConfirmSeconds: 4,
    answerPauseSeconds: 2.5,
    readQuestion: true,
    readAnswer: false,
    speakFeedback: true,
    speechRate: 1.1,
    apiKey: "",
  };

  const RATINGS = ["again", "hard", "good", "easy"];
  const RATING_LABEL = { again: "Nochmal", hard: "Schwer", good: "Gut", easy: "Einfach" };
  const RATING_KEY = { again: "1", hard: "2", good: "3", easy: "4" };

  // ------------------------------------------------------- AnkiWeb DOM access
  const BUTTON_PATTERNS = {
    show: /(show\s*answer|antwort\s*(zeigen|anzeigen)|aufdecken|lösung\s*zeigen)/i,
    again: /^\s*(again|nochmal|erneut|wiederholen)\b/i,
    hard: /^\s*(hard|schwer|schwierig)\b/i,
    good: /^\s*(good|gut)\b/i,
    easy: /^\s*(easy|einfach|leicht)\b/i,
  };

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const st = getComputedStyle(el);
    return st.visibility !== "hidden" && st.display !== "none" && st.opacity !== "0";
  }

  function allButtons() {
    return [...document.querySelectorAll("button, [role=button], input[type=button], input[type=submit]")]
      .filter((b) => !panelHost.contains(b) && isVisible(b) && !b.disabled);
  }

  function buttonLabel(b) {
    // Ease buttons often contain the interval ("10m") in a child element; strip
    // numbers/time units so "<1m Again" or "Again 10m" both match.
    const t = (b.innerText || b.value || b.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
    return t.replace(/^[<>\d.,\s]*(s|m|min|h|d|t|mo|y|j)?\b\s*/i, "");
  }

  function findButton(kind) {
    const re = BUTTON_PATTERNS[kind];
    return allButtons().find((b) => re.test(buttonLabel(b)) || re.test((b.innerText || "").trim().split("\n").pop() || "")) || null;
  }

  function cardRoot() {
    const candidates = ["#qa", ".qa", "#quiz", ".card", "main", "#main", "body"];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (el && isVisible(el) && cleanText(el).length > 0) return el;
    }
    return document.body;
  }

  // Lines that only tell you to reveal the answer (common in custom card
  // templates) are not part of the question.
  const HINT_LINE = /^(antwort aufdecken|antwort zeigen|show answer|tap to (show|reveal)|klicken zum aufdecken)\b.*$/i;

  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("button, script, style, nav, header, footer, [role=button], #anki-voice-coach-host").forEach((n) => n.remove());
    // innerText only honours <br> and block layout when the node is rendered,
    // so measure it off-screen.
    const holder = document.createElement("div");
    holder.style.cssText = "position:absolute;left:-99999px;top:0;width:800px";
    holder.appendChild(clone);
    document.body.appendChild(holder);
    const raw = holder.innerText || clone.textContent || "";
    holder.remove();
    return raw.split("\n").map((l) => l.trim()).filter((l) => !HINT_LINE.test(l))
      .join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  // Answer side without a <hr id=answer>: drop every line that already was on
  // the question side, so only the new (answer) text remains.
  function subtractLines(full, front) {
    const seen = new Set(front.split("\n").map((l) => l.trim()).filter(Boolean));
    return full.split("\n").filter((l) => !seen.has(l.trim())).join("\n")
      .replace(/^(antwort|answer|lösung|loesung)\s*:?\s*\n/i, "").replace(/\n{3,}/g, "\n\n").trim();
  }

  // Returns { front, back } – back is "" while the answer is hidden.
  function readCard() {
    const root = cardRoot();
    const hr = root.querySelector("hr#answer, #answer");
    if (hr && hr.tagName === "HR") {
      const front = textBefore(root, hr);
      const back = textAfter(root, hr);
      return { front, back };
    }
    const full = cleanText(root);
    return { full };
  }

  function textBefore(root, marker) {
    const range = document.createRange();
    range.setStart(root, 0);
    range.setEndBefore(marker);
    return fragmentText(range.cloneContents());
  }
  function textAfter(root, marker) {
    const range = document.createRange();
    range.setStartAfter(marker);
    range.setEnd(root, root.childNodes.length);
    return fragmentText(range.cloneContents());
  }
  function fragmentText(frag) {
    const div = document.createElement("div");
    div.appendChild(frag);
    div.style.cssText = "position:absolute;left:-99999px;white-space:pre-wrap";
    document.body.appendChild(div);
    const t = cleanText(div);
    div.remove();
    return t;
  }

  function pressKey(key) {
    const opts = { key, code: key === " " ? "Space" : `Digit${key}`, bubbles: true, cancelable: true };
    document.activeElement?.blur?.();
    document.dispatchEvent(new KeyboardEvent("keydown", opts));
    document.dispatchEvent(new KeyboardEvent("keyup", opts));
  }

  function pageState() {
    if (RATINGS.some((r) => findButton(r))) return "answer";
    if (findButton("show")) return "question";
    return "none";
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function waitFor(fn, timeout = 4000) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(80);
    }
    return null;
  }

  // ------------------------------------------------------------------ speech
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false; // user wants the mic on
  let speaking = false;

  function setupRecognition() {
    if (!SR) return null;
    const rec = new SR();
    rec.lang = settings.lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      if (speaking) return;
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        if (res.isFinal) onUtterance(res[0].transcript.trim());
        else interim += res[0].transcript;
      }
      ui.setHeard(interim, true);
    };
    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        listening = false;
        ui.setStatus("Mikrofon blockiert – erlaube den Zugriff in der Adressleiste.");
        ui.refresh();
      }
    };
    rec.onend = () => {
      if (listening && !speaking) {
        try { rec.start(); } catch { /* already running */ }
      }
    };
    return rec;
  }

  function micStart() {
    if (!recognition) recognition = setupRecognition();
    if (!recognition) {
      ui.setStatus("Spracherkennung wird von diesem Browser nicht unterstützt (bitte Chrome nutzen).");
      return;
    }
    listening = true;
    try { recognition.start(); } catch { /* already running */ }
    ui.refresh();
  }
  function micStop() {
    listening = false;
    try { recognition?.abort(); } catch { /* ignore */ }
    ui.refresh();
  }

  function pickVoice() {
    const voices = speechSynthesis.getVoices();
    const base = settings.lang.slice(0, 2);
    return voices.find((v) => v.lang === settings.lang && /google|premium|enhanced/i.test(v.name))
      || voices.find((v) => v.lang === settings.lang)
      || voices.find((v) => v.lang.startsWith(base)) || null;
  }

  function speak(text) {
    return new Promise((resolve) => {
      if (!text) return resolve();
      speechSynthesis.cancel();
      speaking = true;
      try { recognition?.abort(); } catch { /* ignore */ }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = settings.lang;
      u.rate = settings.speechRate;
      const v = pickVoice();
      if (v) u.voice = v;
      // Safety net: Chrome sometimes never fires onend (long texts, no audio
      // device), which would freeze the session.
      const words = text.split(/\s+/).length;
      const safety = setTimeout(() => { speechSynthesis.cancel(); done(); }, (words / (2.2 * (settings.speechRate || 1))) * 1000 + 4000);
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safety);
        speaking = false;
        if (listening) { try { recognition.start(); } catch { /* running */ } }
        resolve();
      };
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
    });
  }
  function stopSpeaking() {
    speechSynthesis.cancel();
  }

  // ------------------------------------------------------------- commands
  const norm = (s) => s.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[.,!?;:"'„“]/g, "").replace(/\s+/g, " ").trim();

  // Commands must match the *whole* utterance so normal answers are not
  // mistaken for commands. An optional "claude"/"coach" prefix is allowed.
  const COMMANDS = [
    { id: "start", re: /^(start|starten|los|los gehts|lernen|session starten|fang an|beginnen)$/ },
    { id: "pause", re: /^(pause|stopp?|anhalten|aufhoren|beenden|mikro aus|ruhe)$/ },
    { id: "repeat", re: /^(vorlesen|nochmal vorlesen|wiederholen|frage wiederholen|frage nochmal|was war die frage|lies vor)$/ },
    { id: "reveal", re: /^(ich weiss (es )?nicht|weiss ich nicht|keine ahnung|keinen plan|aufdecken|antwort zeigen|losung( zeigen)?|zeig( mir)? die (antwort|losung)|passe|ich passe)$/ },
    { id: "readback", re: /^(ruckseite( vorlesen)?|antwort vorlesen|lies die (antwort|losung) vor|was ist die (antwort|losung))$/ },
    { id: "explain", re: /^(erklar(e|en)?( das| es| mir das)?|warum|wieso|erklarung|mehr dazu)$/ },
    { id: "confirm", re: /^(ok(ay)?|ja|passt|weiter|nachste( karte)?|bestatigen|einverstanden|richtig so|alles klar)$/ },
    { id: "cancel", re: /^(nein|stimmt nicht|korrektur|falsch bewertet|warte|moment)$/ },
    { id: "rate:again", re: /^((bewert(e|ung)|setze?|mach) )?(again|nochmal|neu)$/ },
    { id: "rate:hard", re: /^((bewert(e|ung)|setze?|mach) )?(hard|schwer|schwierig)$/ },
    { id: "rate:good", re: /^((bewert(e|ung)|setze?|mach) )?(good|gut)$/ },
    { id: "rate:easy", re: /^((bewert(e|ung)|setze?|mach) )?(easy|einfach|leicht)$/ },
    { id: "help", re: /^(hilfe|befehle|was kann ich sagen)$/ },
    { id: "settings", re: /^(einstellungen( offnen)?)$/ },
  ];

  function matchCommand(text) {
    const n = norm(text).replace(/^(hey |ok )?(claude|coach) /, "");
    const c = COMMANDS.find((c) => c.re.test(n));
    return c ? c.id : null;
  }

  // --------------------------------------------------------------- session
  // phases: idle | asking | grading | confirming | waitingNext
  const session = {
    active: false,
    phase: "idle",
    front: "",
    back: "",
    shownAt: 0,
    answerParts: [],
    answerTimer: null,
    lastResult: null,
    confirmTimer: null,
    cardKey: "",
    stats: { again: 0, hard: 0, good: 0, easy: 0 },
  };

  const FEEDBACK_RE = /^\s*(?:hey |ok )?(?:claude[, ]+)?(?:merk(?:e)? dir|notiz|feedback|lerne?|regel|hinweis|korrektur)\s*[:,-]?\s+(.{3,})$/i;
  function matchFeedback(text) {
    const m = String(text).match(FEEDBACK_RE);
    return m ? m[1].trim() : null;
  }

  async function teach(feedbackText) {
    cancelAutoConfirm();
    clearTimeout(session.answerTimer);
    const previous = session.lastResult;
    session.phase = "learning";
    ui.refresh();
    ui.setStatus("Claude merkt sich dein Feedback und bewertet neu …");
    try {
      const res = await chrome.runtime.sendMessage({
        type: "learn",
        payload: {
          front: session.front, back: session.back,
          answer: session.answerParts.join(" ").trim(),
          seconds: (session.answeredAt || Date.now()) - session.shownAt > 0 ? ((session.answeredAt || Date.now()) - session.shownAt) / 1000 : 0,
          feedback: feedbackText, previous,
        },
      });
      if (!res?.ok) throw new Error(res?.error || "Unbekannter Fehler");
      session.lastResult = res.result;
      session.phase = "confirming";
      ui.setResult(res.result);
      ui.setLearned(res.learned);
      ui.refresh();
      const changed = previous?.rating !== res.result.rating;
      ui.setStatus(`Regel gespeichert. Neue Bewertung: ${RATING_LABEL[res.result.rating]} – sag „okay“ oder wähle selbst.`);
      await speak(`${res.learned.ack} ${changed ? `Neue Bewertung: ${RATING_LABEL[res.result.rating]}.` : `Bewertung bleibt ${RATING_LABEL[res.result.rating]}.`}`);
    } catch (err) {
      session.phase = "confirming";
      ui.refresh();
      ui.setStatus(`Feedback konnte nicht gespeichert werden: ${err.message}`);
    }
  }

  function onUtterance(text) {
    if (!text) return;
    ui.setHeard(text, false);
    const cmd = matchCommand(text);
    // While an answer is expected, short words like "ja" or "gut" may BE the
    // answer, so only navigation commands count as commands then.
    const ASKING_COMMANDS = ["start", "pause", "repeat", "reveal", "help", "settings"];
    if (cmd && (session.phase !== "asking" || ASKING_COMMANDS.includes(cmd))) return runCommand(cmd);
    // "Merk dir: …" / "Feedback: …" after a verdict teaches Claude a rule.
    const fb = matchFeedback(text);
    if (fb && session.phase === "confirming" && session.lastResult) return teach(fb);
    if (!session.active) return; // ignore chatter until the session is started
    if (session.phase === "asking") {
      // Collect the answer; finish after a short silence so longer answers can
      // be spoken in several breaths.
      session.answerParts.push(text);
      ui.setAnswer(session.answerParts.join(" "));
      clearTimeout(session.answerTimer);
      session.answerTimer = setTimeout(submitAnswer, (Number(settings.answerPauseSeconds) || 2.5) * 1000);
    }
  }

  async function runCommand(cmd) {
    if (cmd.startsWith("rate:")) {
      const r = cmd.slice(5);
      if (["confirming", "waitingNext", "grading"].includes(session.phase) || pageState() === "answer") {
        return applyRating(r, true);
      }
      return;
    }
    switch (cmd) {
      case "start": return startSession();
      case "pause": return pauseSession();
      case "help": return speak("Sag einfach deine Antwort. Befehle: vorlesen, ich weiß nicht, erklären, okay, nein, nochmal, schwer, gut, einfach, Pause und Start. Nach einer Bewertung kannst du mit merk dir, gefolgt von deinem Hinweis, Claude eine Regel beibringen.");
      case "settings": chrome.runtime.sendMessage({ type: "openOptions" }); return;
      case "repeat":
        if (session.front) return speak(session.front);
        return;
      case "readback":
        if (session.back) return speak(session.back);
        return;
      case "explain":
        if (session.lastResult?.explanation) {
          cancelAutoConfirm();
          await speak(session.lastResult.explanation);
          ui.setStatus("Sag „okay“ oder eine Bewertung.");
        }
        return;
      case "reveal":
        if (session.phase === "asking") {
          clearTimeout(session.answerTimer);
          session.answerParts = [];
          return submitAnswer({ forceAgain: true });
        }
        return;
      case "confirm":
        if (session.phase === "confirming" && session.lastResult) return applyRating(session.lastResult.rating, false);
        if (!session.active) return startSession();
        return;
      case "cancel":
        if (session.phase === "confirming") {
          cancelAutoConfirm();
          ui.setStatus("Okay – welche Bewertung? Nochmal, schwer, gut oder einfach.");
          await speak("Welche Bewertung?");
        }
        return;
    }
  }

  async function startSession() {
    session.active = true;
    micStart();
    ui.refresh();
    if (!settings.apiKey) {
      ui.setStatus("Bitte zuerst den Claude-API-Key in den Einstellungen hinterlegen.");
      await speak("Bitte hinterlege zuerst deinen API-Key in den Einstellungen.");
      return;
    }
    await nextCard();
  }

  function pauseSession() {
    session.active = false;
    session.phase = "idle";
    clearTimeout(session.answerTimer);
    cancelAutoConfirm();
    stopSpeaking();
    ui.setStatus("Pausiert. Sag „Start“, um weiterzumachen.");
    ui.refresh();
    // keep listening for "start" – only the mic button turns the mic off
  }

  async function nextCard() {
    if (!session.active) return;
    const state = await waitFor(() => { const s = pageState(); return s === "none" ? null : s; }, 8000);
    if (!state) {
      session.phase = "idle";
      ui.setStatus("Keine Karte gefunden. Öffne in AnkiWeb einen Stapel zum Lernen (oder alle Karten sind erledigt).");
      await speak("Ich finde keine Karte. Vielleicht bist du für heute fertig.");
      return;
    }
    if (state === "answer") {
      // Answer already revealed (e.g. user clicked manually) – grade without spoken answer.
      ui.setStatus("Antwort ist schon aufgedeckt – sag eine Bewertung.");
      session.phase = "confirming";
      ui.refresh();
      return;
    }
    const card = readCard();
    session.front = card.front ?? card.full ?? "";
    session.back = "";
    session.answerParts = [];
    session.lastResult = null;
    session.cardKey = session.front;
    session.shownAt = Date.now();
    session.phase = "asking";
    ui.showCard(session.front);
    ui.setAnswer("");
    ui.setResult(null);
    ui.setStatus("Ich höre zu – sag deine Antwort.");
    ui.refresh();
    if (settings.readQuestion) await speak(session.front);
    session.shownAt = Date.now();
  }

  async function revealAnswer() {
    const btn = findButton("show");
    if (btn) btn.click(); else pressKey(" ");
    const ok = await waitFor(() => pageState() === "answer", 4000);
    if (!ok) throw new Error("Antwort konnte nicht aufgedeckt werden.");
    await sleep(150);
    const card = readCard();
    if (card.back !== undefined) return card.back;
    // No <hr id=answer> (custom template): strip the question lines.
    return subtractLines(card.full || "", session.front || "") || (card.full || "");
  }

  async function submitAnswer(opts = {}) {
    if (session.phase !== "asking") return;
    session.phase = "grading";
    ui.refresh();
    const answer = session.answerParts.join(" ").trim();
    session.answeredAt = Date.now();
    const seconds = (session.answeredAt - session.shownAt) / 1000;
    try {
      ui.setStatus("Decke die Antwort auf …");
      session.back = await revealAnswer();
      ui.showBack(session.back);
      if (opts.forceAgain) {
        session.lastResult = { rating: "again", correct: false, reason: "Du hast die Antwort nicht gewusst – deshalb „Again“, die Karte kommt bald wieder.", improve: "• Lies die Lösung aufmerksam und sag sie einmal in eigenen Worten.\n• Merk dir das Schlüsselwort der Lösung als Anker.", feedback: "Kein Problem. Hier ist die Lösung.", explanation: "" };
        ui.setResult(session.lastResult);
        await speak(`Die Lösung: ${session.back}`);
        session.phase = "confirming";
        ui.refresh();
        startAutoConfirm();
        return;
      }
      ui.setStatus("Claude bewertet …");
      const res = await chrome.runtime.sendMessage({
        type: "grade",
        payload: { front: session.front, back: session.back, answer, seconds },
      });
      if (!res?.ok) throw new Error(res?.error || "Unbekannter Fehler");
      if (!session.active) return;
      session.lastResult = res.result;
      session.phase = "confirming";
      ui.setResult(res.result);
      ui.refresh();
      if (settings.speakFeedback) {
        await speak(`${res.result.feedback} ${RATING_LABEL[res.result.rating]}.`);
      }
      if (settings.readAnswer && !res.result.correct) await speak(session.back);
      if (session.phase === "confirming") startAutoConfirm();
    } catch (err) {
      session.phase = "confirming";
      ui.refresh();
      ui.setStatus(`Fehler: ${err.message} – sag selbst eine Bewertung.`);
      await speak("Das hat nicht geklappt. Sag selbst eine Bewertung.");
    }
  }

  function startAutoConfirm() {
    cancelAutoConfirm();
    const secs = Number(settings.autoConfirmSeconds);
    if (!secs || secs <= 0) {
      ui.setStatus("Sag „okay“ zum Übernehmen oder eine andere Bewertung.");
      return;
    }
    let left = secs;
    ui.setStatus(`Übernehme in ${left} s – „nein“, „erklären“ oder andere Bewertung sagen.`);
    session.confirmTimer = setInterval(() => {
      left -= 1;
      if (left <= 0) {
        cancelAutoConfirm();
        if (session.phase === "confirming" && session.lastResult) applyRating(session.lastResult.rating, false);
      } else {
        ui.setStatus(`Übernehme in ${left} s – „nein“, „erklären“ oder andere Bewertung sagen.`);
      }
    }, 1000);
  }
  function cancelAutoConfirm() {
    clearInterval(session.confirmTimer);
    session.confirmTimer = null;
  }

  async function applyRating(rating, manual) {
    cancelAutoConfirm();
    if (pageState() !== "answer") {
      try { session.back = await revealAnswer(); } catch { /* ignore */ }
    }
    const btn = findButton(rating);
    if (btn) btn.click(); else pressKey(RATING_KEY[rating]);
    session.stats[rating] += 1;
    session.phase = "waitingNext";
    ui.setStatus(`Bewertet: ${RATING_LABEL[rating]}${manual ? " (von dir)" : ""}`);
    ui.refresh();
    stopSpeaking();
    if (manual) await speak(RATING_LABEL[rating]);
    // wait until AnkiWeb shows the next card's question
    await waitFor(() => pageState() !== "answer", 5000);
    await sleep(300);
    if (session.active) nextCard();
  }

  // ---------------------------------------------------------------- UI panel
  const panelHost = document.createElement("div");
  panelHost.id = "anki-voice-coach-host";
  const shadow = panelHost.attachShadow({ mode: "open" });
  shadow.innerHTML = `
  <style>
    :host { all: initial; }
    .panel { position: fixed; right: 16px; bottom: 16px; width: min(400px, calc(100vw - 32px)); max-height: calc(100vh - 32px);
      display: flex; flex-direction: column; z-index: 2147483647;
      font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1d1d1f;
      background: #fff; border: 1px solid #d9d9e0; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.15); overflow: hidden; }
    .head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: #f5f5f7; border-bottom: 1px solid #e5e5ea; flex: none; }
    .title { font-weight: 600; flex: 1; }
    .dot { width: 10px; height: 10px; border-radius: 50%; background: #c7c7cc; }
    .dot.on { background: #e5484d; animation: pulse 1.4s infinite; }
    @keyframes pulse { 50% { opacity: .35; } }
    button { font: inherit; border: 1px solid #d1d1d6; background: #fff; color: inherit; border-radius: 8px; padding: 4px 10px; cursor: pointer; }
    button.primary { background: #1d1d1f; color: #fff; border-color: #1d1d1f; }
    .body { padding: 10px 12px; display: grid; gap: 10px; overflow: auto; flex: 1 1 auto; min-height: 0; }
    .label { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #8e8e93; margin-bottom: 2px; }
    .box { white-space: pre-wrap; word-break: break-word; }
    .heard { color: #636366; font-style: italic; min-height: 1.4em; }
    .status { font-size: 13px; color: #3a3a3c; }
    .result { border-radius: 10px; padding: 10px 12px; display: grid; gap: 8px; border: 1px solid transparent; }
    .r-again { background: #fde8e8; border-color: #f3b8b8; } .r-hard { background: #fff3dc; border-color: #f1d28f; }
    .r-good { background: #e3f5e8; border-color: #a9dcb8; } .r-easy { background: #e3eefd; border-color: #a8c6f0; }
    .verdict { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
    .badge { font-weight: 700; font-size: 16px; }
    .correct { font-size: 12px; color: #636366; }
    .section .label { color: #6e6e73; }
    details summary { cursor: pointer; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #6e6e73; }
    details .box { margin-top: 4px; }
    .rate-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .rate-row button { padding: 6px 4px; font-size: 13px; }
    .rate-row button.suggested { font-weight: 700; outline: 2px solid currentColor; outline-offset: -2px; }
    .rate-row .again { color: #b42318; } .rate-row .hard { color: #9a6700; } .rate-row .good { color: #1a7f37; } .rate-row .easy { color: #0b5cad; }
    .stats { font-size: 12px; color: #8e8e93; }
    .rules-note { font-size: 12px; color: #636366; }
    .s-learned .box { font-weight: 600; }
    .foot { flex: none; border-top: 1px solid #e5e5ea; padding: 8px 12px; display: grid; gap: 4px; }
    .row { display: flex; gap: 6px; align-items: flex-end; }
    textarea { font: inherit; flex: 1; min-width: 0; resize: none; overflow-y: hidden; border: 1px solid #d1d1d6; border-radius: 8px;
      padding: 6px 8px; min-height: 1.45em; max-height: 40vh; box-sizing: content-box; color: inherit; background: #fff; }
    .foot-hint { font-size: 11px; color: #8e8e93; }
    .min .body, .min .foot { display: none; }
    @media (prefers-color-scheme: dark) {
      .panel { background: #1c1c1e; color: #f2f2f7; border-color: #3a3a3c; }
      .head { background: #2c2c2e; border-color: #3a3a3c; } .foot { border-color: #3a3a3c; }
      button, textarea { background: #2c2c2e; color: #f2f2f7; border-color: #48484a; }
      button.primary { background: #f2f2f7; color: #1c1c1e; }
      .status { color: #d1d1d6; } .heard, .correct { color: #aeaeb2; }
      .r-again { background: #4a1f22; border-color: #7a2e33; } .r-hard { background: #4a3a14; border-color: #7a6020; }
      .r-good { background: #173d24; border-color: #2a6a3e; } .r-easy { background: #172f4d; border-color: #2a5288; }
      .rate-row .again { color: #ff8a80; } .rate-row .hard { color: #ffd166; } .rate-row .good { color: #7ee2a0; } .rate-row .easy { color: #8ab8ff; }
    }
  </style>
  <div class="panel">
    <div class="head">
      <span class="dot"></span>
      <span class="title">Voice Coach</span>
      <button class="mic" title="Mikrofon an/aus">Mikro</button>
      <button class="start primary">Start</button>
      <button class="opts" title="Einstellungen">⚙</button>
      <button class="min-btn" title="Minimieren">–</button>
    </div>
    <div class="body">
      <div class="status">Sag „Start“ oder klicke auf Start.</div>
      <div><div class="label">Gehört</div><div class="heard"></div></div>
      <div class="q-wrap" hidden><div class="label">Frage</div><div class="box q"></div></div>
      <div class="a-wrap" hidden><div class="label">Deine Antwort</div><div class="box a"></div></div>
      <div class="b-wrap" hidden><div class="label">Lösung</div><div class="box b"></div></div>
      <div class="result" hidden>
        <div class="verdict"><span class="badge"></span><span class="correct"></span></div>
        <div class="section s-reason"><div class="label">Warum diese Bewertung</div><div class="box reason"></div></div>
        <div class="section s-improve"><div class="label">Das kannst du verbessern</div><div class="box improve"></div></div>
        <div class="section s-learned" hidden><div class="label">Neu gemerkt (CLAUDE.md)</div><div class="box learned"></div></div>
        <div class="section s-rules" hidden><div class="box rules-note"></div></div>
        <details class="s-expl" open><summary>Erklärung</summary><div class="box expl"></div></details>
        <div class="rate-row">
          <button class="again" data-r="again">Again</button>
          <button class="hard" data-r="hard">Hard</button>
          <button class="good" data-r="good">Good</button>
          <button class="easy" data-r="easy">Easy</button>
        </div>
      </div>
      <div class="stats"></div>
    </div>
    <div class="foot">
      <div class="row">
        <textarea class="typed" rows="1" placeholder="Antwort tippen …"></textarea>
        <button class="send" title="Abschicken (Enter)">↵</button>
      </div>
      <div class="foot-hint">Enter = abschicken · Shift+Enter = neue Zeile</div>
    </div>
  </div>`;

  const $ = (s) => shadow.querySelector(s);
  const RATING_EN = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
  const ui = {
    setStatus: (t) => { $(".status").textContent = t; },
    setHeard: (t, interim) => { $(".heard").textContent = t ? (interim ? `${t} …` : `„${t}“`) : ""; },
    showCard: (front) => { $(".q").textContent = front; $(".q-wrap").hidden = !front; $(".b-wrap").hidden = true; },
    showBack: (back) => { $(".b").textContent = back; $(".b-wrap").hidden = !back; },
    setAnswer: (a) => { $(".a").textContent = a; $(".a-wrap").hidden = !a; },
    setLearned: (l) => {
      $(".s-learned").hidden = !l;
      if (l) $(".learned").textContent = `${l.scope === "global" ? "Für alle Karten" : "Für diese Karte"}: ${l.rule}`;
    },
    setResult: (r) => {
      ui.setLearned(null);
      $(".s-rules").hidden = !r?.rulesApplied;
      if (r?.rulesApplied) $(".rules-note").textContent = `📝 ${r.rulesApplied} gemerkte Regel${r.rulesApplied > 1 ? "n" : ""} berücksichtigt`;
      const el = $(".result");
      if (!r) { el.hidden = true; return; }
      el.hidden = false;
      el.className = `result r-${r.rating}`;
      $(".badge").textContent = `${RATING_EN[r.rating]} · ${RATING_LABEL[r.rating]}`;
      $(".correct").textContent = r.correct ? "✓ inhaltlich richtig" : "✗ noch nicht richtig";
      const reason = r.reason || r.feedback || "";
      $(".reason").textContent = reason;
      $(".s-reason").hidden = !reason;
      $(".improve").textContent = r.improve || "";
      $(".s-improve").hidden = !r.improve;
      $(".expl").textContent = r.explanation || "";
      $(".s-expl").hidden = !r.explanation;
      shadow.querySelectorAll(".rate-row button").forEach((b) => b.classList.toggle("suggested", b.dataset.r === r.rating));
      // bring the verdict into view
      requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "smooth" }));
    },
    refresh: () => {
      $(".dot").classList.toggle("on", listening);
      $(".mic").textContent = listening ? "Mikro an" : "Mikro aus";
      $(".start").textContent = session.active ? "Pause" : "Start";
      const s = session.stats;
      const total = s.again + s.hard + s.good + s.easy;
      $(".stats").textContent = total ? `Heute: ${total} Karten · Nochmal ${s.again} · Schwer ${s.hard} · Gut ${s.good} · Einfach ${s.easy}` : "";
      $(".typed").placeholder = session.phase === "confirming" ? "Feedback an Claude (z. B. „Jahreszahl muss ich nicht wissen“) oder Befehl …" : "Antwort tippen …";
    },
  };

  $(".mic").addEventListener("click", () => (listening ? micStop() : micStart()));
  $(".start").addEventListener("click", () => (session.active ? pauseSession() : startSession()));
  $(".opts").addEventListener("click", () => chrome.runtime.sendMessage({ type: "openOptions" }));
  $(".min-btn").addEventListener("click", () => $(".panel").classList.toggle("min"));

  // Rating buttons in the verdict box.
  shadow.querySelectorAll(".rate-row button").forEach((b) =>
    b.addEventListener("click", () => {
      if (["confirming", "grading"].includes(session.phase) || pageState() === "answer") applyRating(b.dataset.r, b.dataset.r !== session.lastResult?.rating);
    }));

  // Reading the verdict (scrolling, clicking into it) pauses the countdown so
  // there is time to learn from it.
  const holdCountdown = () => {
    if (session.phase === "confirming" && session.confirmTimer) {
      cancelAutoConfirm();
      ui.setStatus("Countdown angehalten – wähle eine Bewertung oder sag „okay“.");
    }
  };
  $(".body").addEventListener("wheel", holdCountdown, { passive: true });
  $(".body").addEventListener("pointerdown", (e) => { if (!e.target.closest?.(".rate-row")) holdCountdown(); });

  // Auto-growing answer field.
  const typed = $(".typed");
  const autoGrow = () => {
    typed.style.height = "auto";
    typed.style.height = `${typed.scrollHeight - 12}px`; // minus vertical padding (content-box)
    typed.style.overflowY = typed.scrollHeight > window.innerHeight * 0.4 ? "auto" : "hidden";
  };
  typed.addEventListener("input", () => {
    autoGrow();
    // While typing an answer, don't let a spoken fragment auto-submit.
    if (session.phase === "asking") clearTimeout(session.answerTimer);
    holdCountdown();
  });
  typed.addEventListener("focus", holdCountdown);
  const sendTyped = () => {
    const v = typed.value.trim();
    typed.value = "";
    autoGrow();
    if (!v) return;
    if (session.phase === "asking") {
      // Typed text is always an answer (plus anything already spoken).
      session.answerParts.push(v);
      ui.setAnswer(session.answerParts.join(" "));
      clearTimeout(session.answerTimer);
      submitAnswer();
      return;
    }
    if (session.phase === "confirming" && session.lastResult && !matchCommand(v)) {
      teach(matchFeedback(v) || v);
      return;
    }
    onUtterance(v);
  };
  $(".send").addEventListener("click", sendTyped);
  // Keep keystrokes away from AnkiWeb's own shortcuts (space, 1–4).
  for (const ev of ["keydown", "keyup", "keypress"]) typed.addEventListener(ev, (e) => e.stopPropagation());
  typed.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendTyped(); }
  });

  // ------------------------------------------------------------------- init
  async function loadSettings() {
    try {
      const s = await chrome.runtime.sendMessage({ type: "getSettings" });
      if (s) settings = { ...settings, ...s };
      if (recognition) recognition.lang = settings.lang;
    } catch { /* extension reloaded */ }
  }
  chrome.storage?.onChanged?.addListener(() => loadSettings());

  function mount() {
    if (!document.body.contains(panelHost)) document.body.appendChild(panelHost);
  }

  // Show the panel only on pages that look like a study screen; AnkiWeb is a
  // single-page app, so keep checking.
  function maybeMount() {
    if (pageState() !== "none" || /\/study/.test(location.pathname)) mount();
  }

  // Mount right away; settings arrive asynchronously and must not block the UI.
  maybeMount();
  ui.refresh();
  setInterval(maybeMount, 1500);
  loadSettings().then(() => ui.refresh());
  speechSynthesis.getVoices();

  // Toolbar icon / keyboard shortcut: show the panel and start or pause.
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type !== "toggle") return false;
    mount();
    $(".panel").classList.remove("min");
    (async () => {
      await loadSettings();
      if (session.active) pauseSession(); else startSession();
    })();
    sendResponse({ ok: true });
    return false;
  });

  // Test hook for the local mock page only.
  if (location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    window.__avc = { onUtterance, session, pageState, readCard, findButton, settings: () => settings };
  }
})();
