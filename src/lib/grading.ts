export const RATINGS = ["again", "hard", "good", "easy"] as const;
export type Rating = (typeof RATINGS)[number];

// AnkiWeb's button labels, and the German words the coach speaks.
export const RATING_NAME: Record<Rating, string> = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
export const RATING_SPOKEN: Record<Rating, string> = { again: "Nochmal", hard: "Schwer", good: "Gut", easy: "Einfach" };

export const isRating = (value: unknown): value is Rating => RATINGS.includes(value as Rating);

// What the panel shows after Claude graded an answer.
export interface GradeResult {
  rating: Rating;
  correct: boolean;
  reason: string;
  improve: string;
  feedback: string;
  explanation: string;
  rulesApplied: number;
}

// Older models (Haiku 4.5, Sonnet 4.5 and earlier) reject output_config.effort.
export const supportsEffort = (model: string) => !/haiku-4|sonnet-4-5|sonnet-4-0|opus-4-[01]|claude-3/.test(model);

const MODELS_WITH_FALLBACKS = ["claude-opus-5-5", "claude-fable-5-1", "claude-sonnet-5-5", "claude-opus-5"];

// Server-side refusal fallbacks exist only on api.anthropic.com and for these models.
export const supportsFallbacks = (settings: { connection: string; model: string }) =>
  settings.connection !== "proxy" && MODELS_WITH_FALLBACKS.includes(settings.model);

// Gateways that drop output_config return JSON wrapped in prose or ```json fences.
export function extractJson(text: string): Record<string, unknown> {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("Claude hat kein JSON geliefert.");
  return JSON.parse(match[0]);
}

export function normalizeGrade(raw: Record<string, unknown>, rulesApplied = 0): GradeResult {
  if (!isRating(raw.rating)) throw new Error("Ungültige Bewertung von Claude.");
  return {
    correct: raw.rating === "good" || raw.rating === "easy",
    reason: "",
    improve: "",
    feedback: "",
    explanation: "",
    ...raw,
    rating: raw.rating,
    rulesApplied,
  } as GradeResult;
}
