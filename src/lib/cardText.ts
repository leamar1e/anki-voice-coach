// Text handling for AnkiWeb's study page that needs no DOM.
import type { Rating } from "./grading";

export type ButtonKind = Rating | "show";

export const BUTTON_PATTERNS: Record<ButtonKind, RegExp> = {
  show: /(show\s*answer|antwort\s*(zeigen|anzeigen)|aufdecken|lösung\s*zeigen)/i,
  again: /^\s*(again|nochmal|erneut|wiederholen)\b/i,
  hard: /^\s*(hard|schwer|schwierig)\b/i,
  good: /^\s*(good|gut)\b/i,
  easy: /^\s*(easy|einfach|leicht)\b/i,
};

// Ease buttons may contain their interval, so "<1m Again", "10m\nGood" and
// "Again" must all match.
export function buttonMatches(kind: ButtonKind, label: string): boolean {
  const pattern = BUTTON_PATTERNS[kind];
  const flat = label.replace(/\s+/g, " ").trim();
  const withoutInterval = flat.replace(/^[<>\d.,\s]*(s|m|min|h|d|t|mo|y|j)?\b\s*/i, "");
  const lastLine = label.trim().split("\n").pop() || "";
  return pattern.test(withoutInterval) || pattern.test(lastLine);
}

// Custom card templates often add a line like "Antwort aufdecken →".
const HINT_LINE = /^(antwort aufdecken|antwort zeigen|show answer|tap to (show|reveal)|klicken zum aufdecken)\b.*$/i;

export function tidyLines(raw: string): string {
  return raw.split("\n").map((l) => l.trim()).filter((l) => !HINT_LINE.test(l))
    .join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

// Answer side without <hr id=answer>: drop every line that was already on the
// question side, so only the answer remains.
export function subtractLines(full: string, front: string): string {
  const seen = new Set(front.split("\n").map((l) => l.trim()).filter(Boolean));
  return full.split("\n").filter((l) => !seen.has(l.trim())).join("\n")
    .replace(/^(antwort|answer|lösung|loesung)\s*:?\s*\n/i, "").replace(/\n{3,}/g, "\n\n").trim();
}
