import { ASKING_COMMANDS, type CommandId, matchCommand, matchFeedback } from "./commands";
import type { GradeResult } from "./grading";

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
} as const satisfies Record<string, readonly string[]>;

export type Phase = keyof typeof TRANSITIONS;
export const PHASES = Object.keys(TRANSITIONS) as Phase[];

export function canGo(from: Phase, to: Phase): boolean {
  return (TRANSITIONS[from] as readonly Phase[]).includes(to);
}

// The user may rate while Claude is still grading, to skip the wait.
export const canRate = (phase: Phase) => phase === "grading" || phase === "confirming";

export interface Session {
  readonly phase: Phase;
  go(to: Phase): boolean;
  leave(from: Phase, to: Phase): boolean;
  active: boolean;
  front: string;
  back: string;
  shownAt: number;
  answeredAt: number;
  answerParts: string[];
  lastResult: GradeResult | null;
}

export function createSession(onPhaseChange: (phase: Phase) => void = () => {}): Session {
  let phase: Phase = "idle";
  return {
    get phase() {
      return phase;
    },
    // Returns false for a transition the table does not allow, so a late
    // timer or a second click cannot act on a card that has moved on.
    go(to) {
      if (to !== "idle" && !canGo(phase, to)) return false;
      phase = to;
      onPhaseChange(phase);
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
  };
}

export type Route =
  | { kind: "command"; id: CommandId }
  | { kind: "answer" }
  | { kind: "feedback"; text: string }
  | { kind: "ignore" };

// What a spoken or typed line means in the current phase.
export function routeInput(phase: Phase, text: string, { typed = false, hasResult = false } = {}): Route {
  const command = matchCommand(text);
  const canTeach = phase === "confirming" && hasResult;
  // Typed text is deliberate: in asking it is always the answer (even "gut"),
  // after grading anything that is not a command is feedback.
  if (typed && phase === "asking") return { kind: "answer" };
  if (typed && canTeach && !command) return { kind: "feedback", text: matchFeedback(text) || text };

  // Spoken: while an answer is expected, "ja" or "gut" may be the answer itself.
  if (command && (phase !== "asking" || ASKING_COMMANDS.includes(command))) return { kind: "command", id: command };
  const feedback = matchFeedback(text);
  if (feedback && canTeach) return { kind: "feedback", text: feedback };
  if (phase === "asking") return { kind: "answer" };
  return { kind: "ignore" };
}
