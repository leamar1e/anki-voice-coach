export const RATINGS = ["again", "hard", "good", "easy"];

// Older models (Haiku 4.5, Sonnet 4.5 and earlier) reject output_config.effort.
export const supportsEffort = (model) => !/haiku-4|sonnet-4-5|sonnet-4-0|opus-4-[01]|claude-3/.test(model);

// Server-side refusal fallbacks exist only on api.anthropic.com and for these models.
export const supportsFallbacks = (settings) => settings.connection !== "proxy"
  && ["claude-opus-5-5", "claude-fable-5-1", "claude-sonnet-5-5", "claude-opus-5"].includes(settings.model);

// Gateways that drop output_config return JSON wrapped in prose or ```json fences.
export function extractJson(text) {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Claude hat kein JSON geliefert.");
  return JSON.parse(m[0]);
}

export function normalizeGrade(raw, rulesApplied = 0) {
  if (!RATINGS.includes(raw.rating)) throw new Error("Ungültige Bewertung von Claude.");
  return {
    correct: raw.rating === "good" || raw.rating === "easy",
    reason: "",
    improve: "",
    feedback: "",
    explanation: "",
    ...raw,
    rulesApplied,
  };
}
