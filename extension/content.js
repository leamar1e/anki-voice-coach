(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/content/page.js
  var page_exports = {};
  __export(page_exports, {
    findButton: () => findButton,
    pageState: () => pageState,
    pressRating: () => pressRating,
    readCard: () => readCard,
    revealAnswer: () => revealAnswer,
    sleep: () => sleep,
    waitFor: () => waitFor
  });

  // src/lib/cardText.js
  var BUTTON_PATTERNS = {
    show: /(show\s*answer|antwort\s*(zeigen|anzeigen)|aufdecken|lösung\s*zeigen)/i,
    again: /^\s*(again|nochmal|erneut|wiederholen)\b/i,
    hard: /^\s*(hard|schwer|schwierig)\b/i,
    good: /^\s*(good|gut)\b/i,
    easy: /^\s*(easy|einfach|leicht)\b/i
  };
  function buttonMatches(kind, label) {
    const re = BUTTON_PATTERNS[kind];
    const flat = label.replace(/\s+/g, " ").trim();
    const withoutInterval = flat.replace(/^[<>\d.,\s]*(s|m|min|h|d|t|mo|y|j)?\b\s*/i, "");
    const lastLine = label.trim().split("\n").pop() || "";
    return re.test(withoutInterval) || re.test(lastLine);
  }
  var HINT_LINE = /^(antwort aufdecken|antwort zeigen|show answer|tap to (show|reveal)|klicken zum aufdecken)\b.*$/i;
  function tidyLines(raw) {
    return raw.split("\n").map((l) => l.trim()).filter((l) => !HINT_LINE.test(l)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function subtractLines(full, front) {
    const seen = new Set(front.split("\n").map((l) => l.trim()).filter(Boolean));
    return full.split("\n").filter((l) => !seen.has(l.trim())).join("\n").replace(/^(antwort|answer|lösung|loesung)\s*:?\s*\n/i, "").replace(/\n{3,}/g, "\n\n").trim();
  }

  // src/lib/grading.js
  var RATINGS = ["again", "hard", "good", "easy"];

  // src/content/page.js
  var RATING_KEY = { again: "1", hard: "2", good: "3", easy: "4" };
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function waitFor(fn, timeout = 4e3) {
    const t0 = Date.now();
    while (Date.now() - t0 < timeout) {
      const v = fn();
      if (v) return v;
      await sleep(80);
    }
    return null;
  }
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return false;
    const st = getComputedStyle(el);
    return st.visibility !== "hidden" && st.display !== "none" && st.opacity !== "0";
  }
  function findButton(kind) {
    return [...document.querySelectorAll("button, [role=button], input[type=button], input[type=submit]")].find((b) => isVisible(b) && !b.disabled && buttonMatches(kind, b.innerText || b.value || b.getAttribute("aria-label") || "")) || null;
  }
  function pageState() {
    if (RATINGS.some((r) => findButton(r))) return "answer";
    if (findButton("show")) return "question";
    return "none";
  }
  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("button, script, style, nav, header, footer, [role=button], #anki-voice-coach-host").forEach((n) => n.remove());
    const holder = document.createElement("div");
    holder.style.cssText = "position:absolute;left:-99999px;top:0;width:800px";
    holder.appendChild(clone);
    document.body.appendChild(holder);
    const raw = holder.innerText || clone.textContent || "";
    holder.remove();
    return tidyLines(raw);
  }
  function cardRoot() {
    for (const sel of ["#qa", ".qa", "#quiz", ".card", "main", "#main", "body"]) {
      const el = document.querySelector(sel);
      if (el && isVisible(el) && cleanText(el).length > 0) return el;
    }
    return document.body;
  }
  function rangeText(range) {
    const div = document.createElement("div");
    div.style.whiteSpace = "pre-wrap";
    div.appendChild(range.cloneContents());
    return cleanText(div);
  }
  function readCard() {
    const root = cardRoot();
    const hr = root.querySelector("hr#answer, #answer");
    if (hr?.tagName !== "HR") return { full: cleanText(root) };
    const before = document.createRange();
    before.setStart(root, 0);
    before.setEndBefore(hr);
    const after = document.createRange();
    after.setStartAfter(hr);
    after.setEnd(root, root.childNodes.length);
    return { front: rangeText(before), back: rangeText(after) };
  }
  function pressKey(key) {
    const opts = { key, code: key === " " ? "Space" : `Digit${key}`, bubbles: true, cancelable: true };
    document.activeElement?.blur?.();
    document.dispatchEvent(new KeyboardEvent("keydown", opts));
    document.dispatchEvent(new KeyboardEvent("keyup", opts));
  }
  async function revealAnswer(front) {
    const btn = findButton("show");
    if (btn) btn.click();
    else pressKey(" ");
    const ok = await waitFor(() => pageState() === "answer", 4e3);
    if (!ok) throw new Error("Antwort konnte nicht aufgedeckt werden.");
    await sleep(150);
    const card = readCard();
    if (card.back !== void 0) return card.back;
    return subtractLines(card.full || "", front || "") || (card.full || "");
  }
  function pressRating(rating) {
    const btn = findButton(rating);
    if (btn) btn.click();
    else pressKey(RATING_KEY[rating]);
  }

  // src/lib/commands.js
  var normalize = (s) => s.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[.,!?;:"'„“]/g, "").replace(/\s+/g, " ").trim();
  var COMMANDS = [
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
    { id: "settings", re: /^(einstellungen( offnen)?)$/ }
  ];
  var ASKING_COMMANDS = ["start", "pause", "repeat", "reveal", "help", "settings"];
  function matchCommand(text) {
    const n = normalize(text).replace(/^(hey |ok )?(claude|coach) /, "");
    return COMMANDS.find((c) => c.re.test(n))?.id ?? null;
  }
  var FEEDBACK_RE = /^\s*(?:hey |ok )?(?:claude[, ]+)?(?:merk(?:e)? dir|notiz|feedback|lerne?|regel|hinweis|korrektur)\s*[:,-]?\s+(.{3,})$/i;
  function matchFeedback(text) {
    return text.match(FEEDBACK_RE)?.[1].trim() ?? null;
  }

  // src/lib/session.js
  var TRANSITIONS = {
    idle: ["asking", "confirming"],
    asking: ["grading", "idle"],
    grading: ["confirming", "rating", "idle"],
    confirming: ["rating", "learning", "idle"],
    learning: ["confirming", "idle"],
    // "confirming" when the next card is already revealed by hand.
    rating: ["asking", "confirming", "idle"]
  };
  var PHASES = Object.keys(TRANSITIONS);
  function canGo(from, to) {
    return TRANSITIONS[from]?.includes(to) ?? false;
  }
  var canRate = (phase) => phase === "grading" || phase === "confirming";
  function createSession() {
    let phase = "idle";
    return {
      get phase() {
        return phase;
      },
      // Returns false for a transition the table does not allow, so a late
      // timer or a second click cannot act on a card that has moved on.
      go(to) {
        if (to !== "idle" && !canGo(phase, to)) return false;
        phase = to;
        return true;
      },
      // For async results: only move on if nothing else changed the phase
      // while waiting, e.g. Claude's grade arriving after the user rated.
      leave(from, to) {
        return phase === from && this.go(to);
      },
      active: false,
      front: "",
      back: "",
      shownAt: 0,
      answeredAt: 0,
      answerParts: [],
      lastResult: null,
      stats: { again: 0, hard: 0, good: 0, easy: 0 }
    };
  }
  function routeInput(phase, text, { typed = false, hasResult = false } = {}) {
    const cmd = matchCommand(text);
    const canTeach = phase === "confirming" && hasResult;
    if (typed && phase === "asking") return { kind: "answer" };
    if (typed && canTeach && !cmd) return { kind: "feedback", text: matchFeedback(text) || text };
    if (cmd && (phase !== "asking" || ASKING_COMMANDS.includes(cmd))) return { kind: "command", id: cmd };
    const fb = matchFeedback(text);
    if (fb && canTeach) return { kind: "feedback", text: fb };
    if (phase === "asking") return { kind: "answer" };
    return { kind: "ignore" };
  }

  // src/content/panel.js
  var RATING_EN = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
  var RATING_LABEL = { again: "Nochmal", hard: "Schwer", good: "Gut", easy: "Einfach" };
  var TEMPLATE = `
<style>
  :host { all: initial; }
  [hidden] { display: none !important; }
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
    <button class="opts" title="Einstellungen">\u2699</button>
    <button class="min-btn" title="Minimieren">\u2013</button>
  </div>
  <div class="body">
    <div class="status">Sag \u201EStart\u201C oder klicke auf Start.</div>
    <div><div class="label">Geh\xF6rt</div><div class="heard"></div></div>
    <div class="q-wrap" hidden><div class="label">Frage</div><div class="box q"></div></div>
    <div class="a-wrap" hidden><div class="label">Deine Antwort</div><div class="box a"></div></div>
    <div class="b-wrap" hidden><div class="label">L\xF6sung</div><div class="box b"></div></div>
    <div class="result" hidden>
      <div class="verdict"><span class="badge"></span><span class="correct"></span></div>
      <div class="section s-reason"><div class="label">Warum diese Bewertung</div><div class="box reason"></div></div>
      <div class="section s-improve"><div class="label">Das kannst du verbessern</div><div class="box improve"></div></div>
      <div class="section s-learned" hidden><div class="label">Neu gemerkt (CLAUDE.md)</div><div class="box learned"></div></div>
      <div class="section s-rules" hidden><div class="box rules-note"></div></div>
      <details class="s-expl" open><summary>Erkl\xE4rung</summary><div class="box expl"></div></details>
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
      <textarea class="typed" rows="1" placeholder="Antwort tippen \u2026"></textarea>
      <button class="send" title="Abschicken (Enter)">\u21B5</button>
    </div>
    <div class="foot-hint">Enter = abschicken \xB7 Shift+Enter = neue Zeile</div>
  </div>
</div>`;
  function createPanel({ getView, onMic, onStartPause, onOptions, onRate, onHold, onTyping, onSubmitTyped }) {
    const host = document.createElement("div");
    host.id = "anki-voice-coach-host";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = TEMPLATE;
    const $ = (s) => shadow.querySelector(s);
    const ui = {
      host,
      expand: () => $(".panel").classList.remove("min"),
      setStatus: (t) => {
        $(".status").textContent = t;
      },
      setHeard: (t, interim) => {
        $(".heard").textContent = t ? interim ? `${t} \u2026` : `\u201E${t}\u201C` : "";
      },
      showCard: (front) => {
        $(".q").textContent = front;
        $(".q-wrap").hidden = !front;
        $(".b-wrap").hidden = true;
      },
      showBack: (back) => {
        $(".b").textContent = back;
        $(".b-wrap").hidden = !back;
      },
      setAnswer: (a) => {
        $(".a").textContent = a;
        $(".a-wrap").hidden = !a;
      },
      setLearned: (l) => {
        $(".s-learned").hidden = !l;
        if (l) $(".learned").textContent = `${l.scope === "global" ? "F\xFCr alle Karten" : "F\xFCr diese Karte"}: ${l.rule}`;
      },
      setResult: (r) => {
        ui.setLearned(null);
        const el = $(".result");
        el.hidden = !r;
        if (!r) return;
        $(".s-rules").hidden = !r.rulesApplied;
        $(".rules-note").textContent = `${r.rulesApplied} gemerkte Regel${r.rulesApplied > 1 ? "n" : ""} ber\xFCcksichtigt`;
        el.className = `result r-${r.rating}`;
        $(".badge").textContent = `${RATING_EN[r.rating]} \xB7 ${RATING_LABEL[r.rating]}`;
        $(".correct").textContent = r.correct ? "\u2713 inhaltlich richtig" : "\u2717 noch nicht richtig";
        const reason = r.reason || r.feedback || "";
        $(".reason").textContent = reason;
        $(".s-reason").hidden = !reason;
        $(".improve").textContent = r.improve || "";
        $(".s-improve").hidden = !r.improve;
        $(".expl").textContent = r.explanation || "";
        $(".s-expl").hidden = !r.explanation;
        shadow.querySelectorAll(".rate-row button").forEach((b) => b.classList.toggle("suggested", b.dataset.r === r.rating));
        requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "smooth" }));
      },
      refresh: () => {
        const { listening, active, phase, stats: s } = getView();
        $(".dot").classList.toggle("on", listening);
        $(".mic").textContent = listening ? "Mikro an" : "Mikro aus";
        $(".start").textContent = active ? "Pause" : "Start";
        const total = s.again + s.hard + s.good + s.easy;
        $(".stats").textContent = total ? `Heute: ${total} Karten \xB7 Nochmal ${s.again} \xB7 Schwer ${s.hard} \xB7 Gut ${s.good} \xB7 Einfach ${s.easy}` : "";
        $(".typed").placeholder = phase === "confirming" ? "Feedback an Claude (z. B. \u201EJahreszahl muss ich nicht wissen\u201C) oder Befehl \u2026" : "Antwort tippen \u2026";
      }
    };
    $(".mic").addEventListener("click", onMic);
    $(".start").addEventListener("click", onStartPause);
    $(".opts").addEventListener("click", onOptions);
    $(".min-btn").addEventListener("click", () => $(".panel").classList.toggle("min"));
    shadow.querySelectorAll(".rate-row button").forEach((b) => b.addEventListener("click", () => onRate(b.dataset.r)));
    $(".body").addEventListener("wheel", onHold, { passive: true });
    $(".body").addEventListener("pointerdown", (e) => {
      if (!e.target.closest?.(".rate-row")) onHold();
    });
    const typed = $(".typed");
    const autoGrow = () => {
      typed.style.height = "auto";
      typed.style.height = `${typed.scrollHeight - 12}px`;
      typed.style.overflowY = typed.scrollHeight > window.innerHeight * 0.4 ? "auto" : "hidden";
    };
    typed.addEventListener("input", () => {
      autoGrow();
      onTyping();
    });
    typed.addEventListener("focus", onHold);
    const submit = () => {
      const v = typed.value.trim();
      typed.value = "";
      autoGrow();
      if (v) onSubmitTyped(v);
    };
    $(".send").addEventListener("click", submit);
    for (const ev of ["keydown", "keyup", "keypress"]) typed.addEventListener(ev, (e) => e.stopPropagation());
    typed.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submit();
      }
    });
    return ui;
  }

  // src/content/coach.js
  var HELP = "Sag einfach deine Antwort. Befehle: vorlesen, ich wei\xDF nicht, erkl\xE4ren, okay, nein, nochmal, schwer, gut, einfach, Pause und Start. Nach einer Bewertung kannst du mit merk dir, gefolgt von deinem Hinweis, Claude eine Regel beibringen.";
  var DONT_KNOW = {
    rating: "again",
    correct: false,
    reason: "Du hast die Antwort nicht gewusst \u2013 deshalb \u201EAgain\u201C, die Karte kommt bald wieder.",
    improve: "\u2022 Lies die L\xF6sung aufmerksam und sag sie einmal in eigenen Worten.\n\u2022 Merk dir das Schl\xFCsselwort der L\xF6sung als Anker.",
    feedback: "Kein Problem. Hier ist die L\xF6sung.",
    explanation: ""
  };
  function createCoach({ page, speech, ui, send, getSettings }) {
    const session = createSession();
    let answerTimer = null;
    let confirmTimer = null;
    const speak = (t) => speech.speak(t);
    const answerText = () => session.answerParts.join(" ").trim();
    async function ask(type, payload) {
      const res = await send({ type, payload });
      if (!res?.ok) throw new Error(res?.error || "Unbekannter Fehler");
      return res;
    }
    function handleInput(text, { typed = false } = {}) {
      if (!text) return;
      if (!typed) ui.setHeard(text, false);
      const route = routeInput(session.phase, text, { typed, hasResult: Boolean(session.lastResult) });
      switch (route.kind) {
        case "command":
          return runCommand(route.id);
        case "feedback":
          return teach(route.text);
        case "answer":
          return addAnswer(text, typed);
      }
    }
    function addAnswer(text, typed) {
      session.answerParts.push(text);
      ui.setAnswer(answerText());
      clearTimeout(answerTimer);
      if (typed) return submitAnswer();
      answerTimer = setTimeout(submitAnswer, (Number(getSettings().answerPauseSeconds) || 2.5) * 1e3);
    }
    function onTyping() {
      if (session.phase === "asking") clearTimeout(answerTimer);
      holdCountdown();
    }
    async function runCommand(cmd) {
      if (cmd.startsWith("rate:")) return rate(cmd.slice(5), true);
      switch (cmd) {
        case "start":
          return start();
        case "pause":
          return pause();
        case "help":
          return speak(HELP);
        case "settings":
          return send({ type: "openOptions" });
        case "repeat":
          return speak(session.front);
        case "readback":
          return speak(session.back);
        case "explain":
          if (!session.lastResult?.explanation) return;
          cancelCountdown();
          await speak(session.lastResult.explanation);
          ui.setStatus("Sag \u201Eokay\u201C oder eine Bewertung.");
          return;
        case "reveal":
          if (session.phase !== "asking") return;
          session.answerParts = [];
          return submitAnswer({ dontKnow: true });
        case "confirm":
          if (session.phase === "confirming" && session.lastResult) return rate(session.lastResult.rating, false);
          if (!session.active) return start();
          return;
        case "cancel":
          if (session.phase !== "confirming") return;
          cancelCountdown();
          ui.setStatus("Okay \u2013 welche Bewertung? Nochmal, schwer, gut oder einfach.");
          return speak("Welche Bewertung?");
      }
    }
    async function start() {
      if (session.active && session.phase !== "idle") return;
      session.active = true;
      speech.start();
      ui.refresh();
      if (!getSettings().apiKey) {
        ui.setStatus("Bitte zuerst den Claude-API-Key in den Einstellungen hinterlegen.");
        return speak("Bitte hinterlege zuerst deinen API-Key in den Einstellungen.");
      }
      return nextCard();
    }
    function pause() {
      session.active = false;
      session.go("idle");
      clearTimeout(answerTimer);
      cancelCountdown();
      speech.stopSpeaking();
      ui.setStatus("Pausiert. Sag \u201EStart\u201C, um weiterzumachen.");
      ui.refresh();
    }
    const toggle = () => session.active ? pause() : start();
    async function nextCard() {
      if (!session.active) return;
      const state = await page.waitFor(() => {
        const s = page.pageState();
        return s === "none" ? null : s;
      }, 8e3);
      if (!session.active) return;
      if (!state) {
        session.go("idle");
        ui.setStatus("Keine Karte gefunden. \xD6ffne in AnkiWeb einen Stapel zum Lernen (oder alle Karten sind erledigt).");
        return speak("Ich finde keine Karte. Vielleicht bist du f\xFCr heute fertig.");
      }
      if (state === "answer") {
        session.lastResult = null;
        session.go("confirming");
        ui.setStatus("Antwort ist schon aufgedeckt \u2013 sag eine Bewertung.");
        ui.refresh();
        return;
      }
      if (!session.go("asking")) return;
      const card = page.readCard();
      session.front = card.front ?? card.full ?? "";
      session.back = "";
      session.answerParts = [];
      session.lastResult = null;
      ui.showCard(session.front);
      ui.setAnswer("");
      ui.setResult(null);
      ui.setStatus("Ich h\xF6re zu \u2013 sag deine Antwort.");
      ui.refresh();
      if (getSettings().readQuestion) await speak(session.front);
      session.shownAt = Date.now();
    }
    function showResult(result) {
      session.lastResult = result;
      ui.setResult(result);
      ui.refresh();
    }
    async function submitAnswer({ dontKnow = false } = {}) {
      clearTimeout(answerTimer);
      if (!session.go("grading")) return;
      ui.refresh();
      session.answeredAt = Date.now();
      const answer = answerText();
      const seconds = (session.answeredAt - session.shownAt) / 1e3;
      try {
        ui.setStatus("Decke die Antwort auf \u2026");
        session.back = await page.revealAnswer(session.front);
        ui.showBack(session.back);
        if (dontKnow) {
          if (!session.leave("grading", "confirming")) return;
          showResult(DONT_KNOW);
          await speak(`Die L\xF6sung: ${session.back}`);
          if (session.phase === "confirming") startCountdown();
          return;
        }
        ui.setStatus("Claude bewertet \u2026");
        const { result } = await ask("grade", { front: session.front, back: session.back, answer, seconds });
        if (!session.active || !session.leave("grading", "confirming")) return;
        showResult(result);
        const { speakFeedback, readAnswer } = getSettings();
        if (speakFeedback) await speak(`${result.feedback} ${RATING_LABEL[result.rating]}.`);
        if (readAnswer && !result.correct) await speak(session.back);
        if (session.phase === "confirming") startCountdown();
      } catch (err) {
        if (!session.leave("grading", "confirming")) return;
        ui.refresh();
        ui.setStatus(`Fehler: ${err.message} \u2013 sag selbst eine Bewertung.`);
        await speak("Das hat nicht geklappt. Sag selbst eine Bewertung.");
      }
    }
    async function teach(feedback) {
      cancelCountdown();
      const previous = session.lastResult;
      if (!session.go("learning")) return;
      ui.refresh();
      ui.setStatus("Claude merkt sich dein Feedback und bewertet neu \u2026");
      try {
        const res = await ask("learn", {
          front: session.front,
          back: session.back,
          answer: answerText(),
          seconds: ((session.answeredAt || Date.now()) - session.shownAt) / 1e3,
          feedback,
          previous
        });
        if (!session.leave("learning", "confirming")) return;
        showResult(res.result);
        ui.setLearned(res.learned);
        const label = RATING_LABEL[res.result.rating];
        ui.setStatus(`Regel gespeichert. Neue Bewertung: ${label} \u2013 sag \u201Eokay\u201C oder w\xE4hle selbst.`);
        const verdict = previous?.rating !== res.result.rating ? `Neue Bewertung: ${label}.` : `Bewertung bleibt ${label}.`;
        await speak(`${res.learned.ack} ${verdict}`);
      } catch (err) {
        if (!session.leave("learning", "confirming")) return;
        ui.refresh();
        ui.setStatus(`Feedback konnte nicht gespeichert werden: ${err.message}`);
      }
    }
    const countdownText = (s) => `\xDCbernehme in ${s} s \u2013 \u201Enein\u201C, \u201Eerkl\xE4ren\u201C oder andere Bewertung sagen.`;
    function startCountdown() {
      cancelCountdown();
      let left = Number(getSettings().autoConfirmSeconds);
      if (!left || left <= 0) {
        ui.setStatus("Sag \u201Eokay\u201C zum \xDCbernehmen oder eine andere Bewertung.");
        return;
      }
      ui.setStatus(countdownText(left));
      confirmTimer = setInterval(() => {
        left -= 1;
        if (left > 0) return ui.setStatus(countdownText(left));
        cancelCountdown();
        if (session.lastResult) rate(session.lastResult.rating, false);
      }, 1e3);
    }
    function cancelCountdown() {
      clearInterval(confirmTimer);
      confirmTimer = null;
    }
    function holdCountdown() {
      if (session.phase !== "confirming" || !confirmTimer) return;
      cancelCountdown();
      ui.setStatus("Countdown angehalten \u2013 w\xE4hle eine Bewertung oder sag \u201Eokay\u201C.");
    }
    async function rate(rating, manual) {
      if (!canRate(session.phase) || !session.go("rating")) return;
      cancelCountdown();
      if (page.pageState() !== "answer") {
        try {
          session.back = await page.revealAnswer(session.front);
        } catch {
        }
      }
      page.pressRating(rating);
      session.stats[rating] += 1;
      ui.setStatus(`Bewertet: ${RATING_LABEL[rating]}${manual ? " (von dir)" : ""}`);
      ui.refresh();
      speech.stopSpeaking();
      if (manual) await speak(RATING_LABEL[rating]);
      await page.waitFor(() => page.pageState() !== "answer", 5e3);
      await page.sleep(300);
      return nextCard();
    }
    const rateByClick = (rating) => rate(rating, rating !== session.lastResult?.rating);
    return { session, handleInput, onTyping, holdCountdown, rateByClick, start, pause, toggle };
  }

  // src/content/speech.js
  function createSpeech({ getSettings, onFinal, onInterim, onBlocked, onChange }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let listening = false;
    let speaking = false;
    const resume = () => {
      if (listening && !speaking) {
        try {
          recognition.start();
        } catch {
        }
      }
    };
    function setup() {
      const rec = new SR();
      rec.lang = getSettings().lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (ev) => {
        if (speaking) return;
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const res = ev.results[i];
          if (res.isFinal) onFinal(res[0].transcript.trim());
          else interim += res[0].transcript;
        }
        onInterim(interim);
      };
      rec.onerror = (ev) => {
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          listening = false;
          onBlocked("Mikrofon blockiert \u2013 erlaube den Zugriff in der Adressleiste.");
          onChange();
        }
      };
      rec.onend = resume;
      return rec;
    }
    function start() {
      if (!SR) {
        onBlocked("Spracherkennung wird von diesem Browser nicht unterst\xFCtzt (bitte Chrome nutzen).");
        return;
      }
      recognition ??= setup();
      listening = true;
      resume();
      onChange();
    }
    function stop() {
      listening = false;
      recognition?.abort();
      onChange();
    }
    function pickVoice(lang) {
      const voices = speechSynthesis.getVoices();
      return voices.find((v) => v.lang === lang && /google|premium|enhanced/i.test(v.name)) || voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.slice(0, 2))) || null;
    }
    function speak(text) {
      return new Promise((resolve) => {
        if (!text) return resolve();
        const { lang, speechRate } = getSettings();
        speechSynthesis.cancel();
        speaking = true;
        recognition?.abort();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = speechRate;
        const v = pickVoice(lang);
        if (v) u.voice = v;
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(safety);
          speaking = false;
          resume();
          resolve();
        };
        const words = text.split(/\s+/).length;
        const safety = setTimeout(() => {
          speechSynthesis.cancel();
          done();
        }, words / (2.2 * (speechRate || 1)) * 1e3 + 4e3);
        u.onend = done;
        u.onerror = done;
        speechSynthesis.speak(u);
      });
    }
    return {
      start,
      stop,
      speak,
      stopSpeaking: () => speechSynthesis.cancel(),
      get listening() {
        return listening;
      },
      setLang(lang) {
        if (recognition) recognition.lang = lang;
      }
    };
  }

  // src/lib/settings.js
  var DEFAULT_SETTINGS = {
    apiKey: "",
    // "direct": api.anthropic.com with x-api-key. "proxy": a local gateway that
    // speaks the Anthropic API, with Authorization: Bearer.
    connection: "direct",
    baseUrl: "",
    model: "claude-opus-5-5",
    effort: "low",
    lang: "de-DE",
    autoConfirmSeconds: 4,
    answerPauseSeconds: 2.5,
    readQuestion: true,
    readAnswer: false,
    speakFeedback: true,
    speechRate: 1.1
  };

  // src/content.js
  if (!window.__ankiVoiceCoachLoaded) {
    window.__ankiVoiceCoachLoaded = true;
    main();
  }
  function main() {
    let settings = { ...DEFAULT_SETTINGS, apiKey: "" };
    const getSettings = () => settings;
    const send = (msg) => chrome.runtime.sendMessage(msg);
    let coach = null;
    const speech = createSpeech({
      getSettings,
      onFinal: (text) => coach.handleInput(text),
      onInterim: (text) => ui.setHeard(text, true),
      onBlocked: (msg) => ui.setStatus(msg),
      onChange: () => ui.refresh()
    });
    const ui = createPanel({
      getView: () => ({ listening: speech.listening, active: coach.session.active, phase: coach.session.phase, stats: coach.session.stats }),
      onMic: () => speech.listening ? speech.stop() : speech.start(),
      onStartPause: () => coach.toggle(),
      onOptions: () => send({ type: "openOptions" }),
      onRate: (rating) => coach.rateByClick(rating),
      onHold: () => coach.holdCountdown(),
      onTyping: () => coach.onTyping(),
      onSubmitTyped: (text) => coach.handleInput(text, { typed: true })
    });
    coach = createCoach({ page: page_exports, speech, ui, send, getSettings });
    async function loadSettings() {
      try {
        const s = await send({ type: "getSettings" });
        if (s) settings = { ...settings, ...s };
        speech.setLang(settings.lang);
      } catch {
      }
    }
    chrome.storage.onChanged.addListener(loadSettings);
    const mount = () => {
      if (!document.body.contains(ui.host)) document.body.appendChild(ui.host);
    };
    const maybeMount = () => {
      if (pageState() !== "none" || /\/study/.test(location.pathname)) mount();
    };
    maybeMount();
    ui.refresh();
    setInterval(maybeMount, 1500);
    loadSettings().then(() => ui.refresh());
    speechSynthesis.getVoices();
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (msg.type !== "toggle") return false;
      mount();
      ui.expand();
      loadSettings().then(() => coach.toggle());
      sendResponse({ ok: true });
      return false;
    });
    if (location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
      window.__avc = { onUtterance: coach.handleInput, session: coach.session, pageState, readCard, settings: getSettings };
    }
  }
})();
