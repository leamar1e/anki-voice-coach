// The study flow: show card, listen, let Claude grade, confirm, rate, repeat.
// Every phase change goes through session.go()/leave(), which refuse
// transitions the table in lib/session.js does not allow.
import { canRate, createSession, routeInput } from "../lib/session.js";
import { RATING_LABEL } from "./panel.js";

const HELP = "Sag einfach deine Antwort. Befehle: vorlesen, ich weiß nicht, erklären, okay, nein, nochmal, schwer, gut, einfach, Pause und Start. Nach einer Bewertung kannst du mit merk dir, gefolgt von deinem Hinweis, Claude eine Regel beibringen.";

const DONT_KNOW = {
  rating: "again",
  correct: false,
  reason: "Du hast die Antwort nicht gewusst – deshalb „Again“, die Karte kommt bald wieder.",
  improve: "• Lies die Lösung aufmerksam und sag sie einmal in eigenen Worten.\n• Merk dir das Schlüsselwort der Lösung als Anker.",
  feedback: "Kein Problem. Hier ist die Lösung.",
  explanation: "",
};

// send(msg) -> Promise<response>, talks to the background worker.
export function createCoach({ page, speech, ui, send, getSettings }) {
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

  // Input ------------------------------------------------------------------

  function handleInput(text, { typed = false } = {}) {
    if (!text) return;
    if (!typed) ui.setHeard(text, false);
    const route = routeInput(session.phase, text, { typed, hasResult: Boolean(session.lastResult) });
    switch (route.kind) {
      case "command": return runCommand(route.id);
      case "feedback": return teach(route.text);
      case "answer": return addAnswer(text, typed);
    }
  }

  function addAnswer(text, typed) {
    session.answerParts.push(text);
    ui.setAnswer(answerText());
    clearTimeout(answerTimer);
    if (typed) return submitAnswer();
    // Spoken: wait for a pause so an answer can span several breaths.
    answerTimer = setTimeout(submitAnswer, (Number(getSettings().answerPauseSeconds) || 2.5) * 1000);
  }

  // Typing means the user is still answering or reading.
  function onTyping() {
    if (session.phase === "asking") clearTimeout(answerTimer);
    holdCountdown();
  }

  async function runCommand(cmd) {
    if (cmd.startsWith("rate:")) return rate(cmd.slice(5), true);
    switch (cmd) {
      case "start": return start();
      case "pause": return pause();
      case "help": return speak(HELP);
      case "settings": return send({ type: "openOptions" });
      case "repeat": return speak(session.front);
      case "readback": return speak(session.back);
      case "explain":
        if (!session.lastResult?.explanation) return;
        cancelCountdown();
        await speak(session.lastResult.explanation);
        ui.setStatus("Sag „okay“ oder eine Bewertung.");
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
        ui.setStatus("Okay – welche Bewertung? Nochmal, schwer, gut oder einfach.");
        return speak("Welche Bewertung?");
    }
  }

  // Session ----------------------------------------------------------------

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
    ui.setStatus("Pausiert. Sag „Start“, um weiterzumachen.");
    ui.refresh();
  }

  const toggle = () => (session.active ? pause() : start());

  async function nextCard() {
    if (!session.active) return;
    const state = await page.waitFor(() => { const s = page.pageState(); return s === "none" ? null : s; }, 8000);
    if (!session.active) return;
    if (!state) {
      session.go("idle");
      ui.setStatus("Keine Karte gefunden. Öffne in AnkiWeb einen Stapel zum Lernen (oder alle Karten sind erledigt).");
      return speak("Ich finde keine Karte. Vielleicht bist du für heute fertig.");
    }
    if (state === "answer") {
      // Revealed by hand: nothing to grade, the user rates.
      session.lastResult = null;
      session.go("confirming");
      ui.setStatus("Antwort ist schon aufgedeckt – sag eine Bewertung.");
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
    ui.setStatus("Ich höre zu – sag deine Antwort.");
    ui.refresh();
    if (getSettings().readQuestion) await speak(session.front);
    // Thinking time starts once the question has been read out.
    session.shownAt = Date.now();
  }

  // Grading ----------------------------------------------------------------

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
    const seconds = (session.answeredAt - session.shownAt) / 1000;
    try {
      ui.setStatus("Decke die Antwort auf …");
      session.back = await page.revealAnswer(session.front);
      ui.showBack(session.back);
      if (dontKnow) {
        if (!session.leave("grading", "confirming")) return;
        showResult(DONT_KNOW);
        await speak(`Die Lösung: ${session.back}`);
        if (session.phase === "confirming") startCountdown();
        return;
      }
      ui.setStatus("Claude bewertet …");
      const { result } = await ask("grade", { front: session.front, back: session.back, answer, seconds });
      // The user may have paused or rated by hand while Claude was busy.
      if (!session.active || !session.leave("grading", "confirming")) return;
      showResult(result);
      const { speakFeedback, readAnswer } = getSettings();
      if (speakFeedback) await speak(`${result.feedback} ${RATING_LABEL[result.rating]}.`);
      if (readAnswer && !result.correct) await speak(session.back);
      if (session.phase === "confirming") startCountdown();
    } catch (err) {
      if (!session.leave("grading", "confirming")) return;
      ui.refresh();
      ui.setStatus(`Fehler: ${err.message} – sag selbst eine Bewertung.`);
      await speak("Das hat nicht geklappt. Sag selbst eine Bewertung.");
    }
  }

  async function teach(feedback) {
    cancelCountdown();
    const previous = session.lastResult;
    if (!session.go("learning")) return;
    ui.refresh();
    ui.setStatus("Claude merkt sich dein Feedback und bewertet neu …");
    try {
      const res = await ask("learn", {
        front: session.front,
        back: session.back,
        answer: answerText(),
        seconds: ((session.answeredAt || Date.now()) - session.shownAt) / 1000,
        feedback,
        previous,
      });
      if (!session.leave("learning", "confirming")) return;
      showResult(res.result);
      ui.setLearned(res.learned);
      const label = RATING_LABEL[res.result.rating];
      ui.setStatus(`Regel gespeichert. Neue Bewertung: ${label} – sag „okay“ oder wähle selbst.`);
      const verdict = previous?.rating !== res.result.rating ? `Neue Bewertung: ${label}.` : `Bewertung bleibt ${label}.`;
      await speak(`${res.learned.ack} ${verdict}`);
    } catch (err) {
      if (!session.leave("learning", "confirming")) return;
      ui.refresh();
      ui.setStatus(`Feedback konnte nicht gespeichert werden: ${err.message}`);
    }
  }

  // Confirming -------------------------------------------------------------

  const countdownText = (s) => `Übernehme in ${s} s – „nein“, „erklären“ oder andere Bewertung sagen.`;

  function startCountdown() {
    cancelCountdown();
    let left = Number(getSettings().autoConfirmSeconds);
    if (!left || left <= 0) {
      ui.setStatus("Sag „okay“ zum Übernehmen oder eine andere Bewertung.");
      return;
    }
    ui.setStatus(countdownText(left));
    confirmTimer = setInterval(() => {
      left -= 1;
      if (left > 0) return ui.setStatus(countdownText(left));
      cancelCountdown();
      if (session.lastResult) rate(session.lastResult.rating, false);
    }, 1000);
  }

  function cancelCountdown() {
    clearInterval(confirmTimer);
    confirmTimer = null;
  }

  function holdCountdown() {
    if (session.phase !== "confirming" || !confirmTimer) return;
    cancelCountdown();
    ui.setStatus("Countdown angehalten – wähle eine Bewertung oder sag „okay“.");
  }

  // Rating -----------------------------------------------------------------

  async function rate(rating, manual) {
    if (!canRate(session.phase) || !session.go("rating")) return;
    cancelCountdown();
    if (page.pageState() !== "answer") {
      // Rated while the answer was still being revealed.
      try { session.back = await page.revealAnswer(session.front); } catch { /* rate anyway */ }
    }
    page.pressRating(rating);
    session.stats[rating] += 1;
    ui.setStatus(`Bewertet: ${RATING_LABEL[rating]}${manual ? " (von dir)" : ""}`);
    ui.refresh();
    speech.stopSpeaking();
    if (manual) await speak(RATING_LABEL[rating]);
    await page.waitFor(() => page.pageState() !== "answer", 5000);
    await page.sleep(300);
    return nextCard();
  }

  // A click on a rating button is manual unless it confirms Claude's choice.
  const rateByClick = (rating) => rate(rating, rating !== session.lastResult?.rating);

  return { session, handleInput, onTyping, holdCountdown, rateByClick, start, pause, toggle };
}
