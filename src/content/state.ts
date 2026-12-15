// Everything the panel shows, as signals. The coach writes them, the panel
// components read them and re-render only the parts that changed.
import { signal } from "@preact/signals";
import type { GradeResult, Rating } from "../lib/grading";
import type { Phase } from "../lib/session";
import type { LearnedRule } from "../messages";

export interface Countdown {
  total: number;
  left: number;
}

export interface Heard {
  text: string;
  // Still being spoken: the recognizer may change it.
  interim: boolean;
}

export function createCoachState() {
  return {
    phase: signal<Phase>("idle"),
    active: signal(false),
    listening: signal(false),
    minimized: signal(false),
    // One line under the phase in the header: what happens next.
    status: signal("„Start“ sagen oder auf Start klicken."),
    heard: signal<Heard>({ text: "", interim: false }),
    front: signal(""),
    back: signal(""),
    answer: signal(""),
    result: signal<GradeResult | null>(null),
    learned: signal<LearnedRule | null>(null),
    countdown: signal<Countdown | null>(null),
    stats: signal<Record<Rating, number>>({ again: 0, hard: 0, good: 0, easy: 0 }),
  };
}

export type CoachState = ReturnType<typeof createCoachState>;
