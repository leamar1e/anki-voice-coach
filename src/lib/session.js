import { ASKING_COMMANDS, matchCommand, matchFeedback } from "./commands.js";

// One card goes idle -> asking -> grading -> confirming -> rating -> asking …
//   asking      card is shown, the coach listens for the answer
//   grading     answer revealed on AnkiWeb, Claude is rating it
//   confirming  Claude's rating is shown, countdown runs
//   learning    feedback goes into CLAUDE.md, then the card is regraded
//   rating      an ease button was pressed, waiting for the next card
const TRANSITIONS = {
  idle: ["asking", "confirming"],
  asking: ["grading", "idle"],
  grading: ["confirming", "rating", "idle"],
  confirming: ["rating", "learning", "idle"],
  learning: ["confirming", "idle"],
  // "confirming" when the next card is already revealed by hand.
  rating: ["asking", "confirming", "idle"],
};

export const PHASES = Object.keys(TRANSITIONS);

export function canGo(from, to) {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

// The user may rate while Claude is still grading, to skip the wait.
export const canRate = (phase) => phase === "grading" || phase === "confirming";

export function createSession() {
  let phase = "idle";
  return {
    get phase() { return phase; },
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
    stats: { again: 0, hard: 0, good: 0, easy: 0 },
  };
}

// What a spoken or typed line means in the current phase:
//   { kind: "command", id } | { kind: "answer" } | { kind: "feedback", text } | { kind: "ignore" }
export function routeInput(phase, text, { typed = false, hasResult = false } = {}) {
  const cmd = matchCommand(text);
  const canTeach = phase === "confirming" && hasResult;
  // Typed text is deliberate: in asking it is always the answer (even "gut"),
  // after grading anything that is not a command is feedback.
  if (typed && phase === "asking") return { kind: "answer" };
  if (typed && canTeach && !cmd) return { kind: "feedback", text: matchFeedback(text) || text };

  // Spoken: while an answer is expected, "ja" or "gut" may be the answer itself.
  if (cmd && (phase !== "asking" || ASKING_COMMANDS.includes(cmd))) return { kind: "command", id: cmd };
  const fb = matchFeedback(text);
  if (fb && canTeach) return { kind: "feedback", text: fb };
  if (phase === "asking") return { kind: "answer" };
  return { kind: "ignore" };
}
