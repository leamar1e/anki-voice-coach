// The study flow: show card, listen, let Claude grade, confirm, rate, repeat.
// Every phase change goes through session.go()/leave(), which refuse
// transitions the table in lib/session.ts does not allow. What the panel
// shows lives in the signals of CoachState.
import { batch } from "@preact/signals";
import { type GradeResult, RATING_NAME, RATING_SPOKEN, type Rating } from "../lib/grading";
import { canRate, createSession, routeInput } from "../lib/session";
import type { CommandId } from "../lib/commands";
import type { Settings } from "../lib/settings";
import type { Message, MessageType, Response } from "../messages";
import type * as Page from "./page";
import type { Speech } from "./speech";
import type { CoachState } from "./state";

const HELP = "Sag einfach deine Antwort. Befehle: vorlesen, ich weiß nicht, erklären, okay, nein, nochmal, schwer, gut, einfach, Pause und Start. Nach einer Bewertung kannst du mit merk dir, gefolgt von deinem Hinweis, Claude eine Regel beibringen.";

const DONT_KNOW: GradeResult = {
  rating: "again",
  correct: false,
  reason: "Die Antwort war nicht bekannt – deshalb „Again“, die Karte kommt bald wieder.",
  improve: "• Die Lösung aufmerksam lesen und einmal in eigenen Worten sagen.\n• Das Schlüsselwort der Lösung als Anker merken.",
  feedback: "Kein Problem. Hier ist die Lösung.",
  explanation: "",
  rulesApplied: 0,
};

interface CoachOptions {
  page: typeof Page;
  speech: Speech;
  state: CoachState;
  send: <T extends MessageType>(message: Message<T>) => Promise<Response<T>>;
  getSettings: () => Settings;
}

export type Coach = ReturnType<typeof createCoach>;

export function createCoach({ page, speech, state, send, getSettings }: CoachOptions) {
  const session = createSession((phase) => (state.phase.value = phase));
  let answerTimer: ReturnType<typeof setTimeout> | undefined;
  let confirmTimer: ReturnType<typeof setInterval> | undefined;

  const speak = (text: string) => speech.speak(text);
  const setStatus = (text: string) => (state.status.value = text);
  const answerText = () => session.answerParts.join(" ").trim();
  const thinkingSeconds = () => ((session.answeredAt || Date.now()) - session.shownAt) / 1000;

  // Input ------------------------------------------------------------------

  function handleInput(text: string, { typed = false } = {}) {
    if (!text) return;
    if (!typed) state.heard.value = { text, interim: false };
    const route = routeInput(session.phase, text, { typed, hasResult: Boolean(session.lastResult) });
    switch (route.kind) {
      case "command": return runCommand(route.id);
      case "feedback": return teach(route.text);
      case "answer": return addAnswer(text, typed);
    }
  }

  function addAnswer(text: string, typed: boolean) {
    session.answerParts.push(text);
    state.answer.value = answerText();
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

  async function runCommand(command: CommandId) {
    if (command.startsWith("rate:")) return rate(command.slice(5) as Rating, true);
    switch (command) {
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
        setStatus("„Okay“ oder eine Bewertung sagen.");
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
        setStatus("Welche Bewertung? Nochmal, schwer, gut oder einfach.");
        return speak("Welche Bewertung?");
    }
  }

  // Session ----------------------------------------------------------------

  async function start() {
    if (session.active && session.phase !== "idle") return;
    setActive(true);
    speech.start();
    if (!getSettings().apiKey) {
      setStatus("Zuerst den API-Key in den Einstellungen eintragen.");
      return speak("Bitte hinterlege zuerst deinen API-Key in den Einstellungen.");
    }
    return nextCard();
  }

  function pause() {
    setActive(false);
    session.go("idle");
    clearTimeout(answerTimer);
    cancelCountdown();
    speech.stopSpeaking();
    setStatus("„Start“ sagen, um weiterzumachen.");
  }

  function setActive(active: boolean) {
    session.active = active;
    state.active.value = active;
  }

  const toggle = () => (session.active ? pause() : start());

  async function nextCard() {
    if (!session.active) return;
    const pageState = await page.waitFor(() => {
      const current = page.pageState();
      return current === "none" ? null : current;
    }, 8000);
    if (!session.active) return;
    if (!pageState) {
      session.go("idle");
      setStatus("Keine Karte gefunden. In AnkiWeb einen Stapel zum Lernen öffnen.");
      return speak("Ich finde keine Karte. Vielleicht bist du für heute fertig.");
    }
    const card = page.readCard();
    if (pageState === "answer") {
      // Revealed by hand: nothing to grade, the user rates.
      showCard(card.front ?? card.full);
      session.back = card.back ?? "";
      state.back.value = session.back;
      session.go("confirming");
      setStatus("Antwort ist schon aufgedeckt – Bewertung sagen.");
      return;
    }
    if (!session.go("asking")) return;
    showCard(card.front ?? card.full);
    if (getSettings().readQuestion) await speak(session.front);
    // Thinking time starts once the question has been read out.
    session.shownAt = Date.now();
  }

  function showCard(front: string) {
    Object.assign(session, { front, back: "", answerParts: [], lastResult: null });
    batch(() => {
      state.front.value = front;
      state.back.value = "";
      state.answer.value = "";
      state.heard.value = { text: "", interim: false };
      state.result.value = null;
      state.learned.value = null;
      state.status.value = "Antwort sprechen oder tippen.";
    });
  }

  // Grading ----------------------------------------------------------------

  function showResult(result: GradeResult) {
    session.lastResult = result;
    batch(() => {
      state.result.value = result;
      state.learned.value = null;
    });
  }

  async function submitAnswer({ dontKnow = false } = {}) {
    clearTimeout(answerTimer);
    if (!session.go("grading")) return;
    session.answeredAt = Date.now();
    try {
      setStatus("Deckt die Antwort auf …");
      session.back = await page.revealAnswer(session.front);
      state.back.value = session.back;
      if (dontKnow) return await showSolution();

      setStatus("Claude bewertet die Antwort.");
      const request = { front: session.front, back: session.back, answer: answerText(), seconds: thinkingSeconds() };
      const response = await send({ type: "grade", payload: request });
      if (!response.ok) throw new Error(response.error);
      // The user may have paused or rated by hand while Claude was busy.
      if (!session.active || !session.leave("grading", "confirming")) return;
      showResult(response.result);
      await readOutResult(response.result);
      if (session.phase === "confirming") startCountdown();
    } catch (err) {
      if (!session.leave("grading", "confirming")) return;
      setStatus(`${errorText(err)} Bewertung selbst wählen.`);
      await speak("Das hat nicht geklappt. Sag selbst eine Bewertung.");
    }
  }

  async function showSolution() {
    if (!session.leave("grading", "confirming")) return;
    showResult(DONT_KNOW);
    await speak(`Die Lösung: ${session.back}`);
    if (session.phase === "confirming") startCountdown();
  }

  async function readOutResult(result: GradeResult) {
    const { speakFeedback, readAnswer } = getSettings();
    if (speakFeedback) await speak(`${result.feedback} ${RATING_SPOKEN[result.rating]}.`);
    if (readAnswer && !result.correct) await speak(session.back);
  }

  async function teach(feedback: string) {
    cancelCountdown();
    const previous = session.lastResult;
    if (!session.go("learning")) return;
    setStatus("Claude merkt sich das Feedback und bewertet neu.");
    try {
      const request = { front: session.front, back: session.back, answer: answerText(), seconds: thinkingSeconds(), feedback, previous };
      const response = await send({ type: "learn", payload: request });
      if (!response.ok) throw new Error(response.error);
      if (!session.leave("learning", "confirming")) return;
      showResult(response.result);
      state.learned.value = response.learned;
      const { rating } = response.result;
      setStatus(`„Okay“ übernimmt ${RATING_NAME[rating]}.`);
      const verdict = previous?.rating !== rating ? `Neue Bewertung: ${RATING_SPOKEN[rating]}.` : `Bewertung bleibt ${RATING_SPOKEN[rating]}.`;
      await speak(`${response.learned.ack} ${verdict}`);
    } catch (err) {
      if (!session.leave("learning", "confirming")) return;
      setStatus(`Feedback nicht gespeichert: ${errorText(err)}`);
    }
  }

  // Confirming -------------------------------------------------------------

  function startCountdown() {
    cancelCountdown();
    const total = Number(getSettings().autoConfirmSeconds);
    if (!total || total <= 0) {
      const suggested = session.lastResult?.rating;
      setStatus(suggested ? `„Okay“ übernimmt ${RATING_NAME[suggested]}.` : "Bewertung sagen oder wählen.");
      return;
    }
    setStatus("„Nein“ oder ein Klick hält an.");
    state.countdown.value = { total, left: total };
    confirmTimer = setInterval(() => {
      const left = (state.countdown.value?.left ?? 0) - 1;
      if (left > 0) {
        state.countdown.value = { total, left };
        return;
      }
      cancelCountdown();
      if (session.lastResult) rate(session.lastResult.rating, false);
    }, 1000);
  }

  function cancelCountdown() {
    clearInterval(confirmTimer);
    confirmTimer = undefined;
    state.countdown.value = null;
  }

  function holdCountdown() {
    if (session.phase !== "confirming" || !confirmTimer) return;
    cancelCountdown();
    setStatus("Angehalten. Bewertung wählen oder „okay“ sagen.");
  }

  // Rating -----------------------------------------------------------------

  async function rate(rating: Rating, manual: boolean) {
    if (!canRate(session.phase) || !session.go("rating")) return;
    cancelCountdown();
    if (page.pageState() !== "answer") {
      // Rated while the answer was still being revealed.
      try {
        session.back = await page.revealAnswer(session.front);
      } catch {
        // rate anyway
      }
    }
    page.pressRating(rating);
    state.stats.value = { ...state.stats.value, [rating]: state.stats.value[rating] + 1 };
    setStatus(`Bewertet: ${RATING_NAME[rating]}${manual ? " (selbst gewählt)" : ""}`);
    speech.stopSpeaking();
    if (manual) await speak(RATING_SPOKEN[rating]);
    await page.waitFor(() => page.pageState() !== "answer", 5000);
    await page.sleep(300);
    return nextCard();
  }

  // A click on a rating button is manual unless it confirms Claude's choice.
  const rateByClick = (rating: Rating) => rate(rating, rating !== session.lastResult?.rating);

  return { session, handleInput, onTyping, holdCountdown, rateByClick, start, pause, toggle };
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err));
