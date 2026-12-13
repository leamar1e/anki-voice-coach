export const DEFAULT_SETTINGS = {
  apiKey: "",
  // "direct": api.anthropic.com with x-api-key. "proxy": a local gateway with
  // Authorization: Bearer.
  connection: "direct",
  baseUrl: "http://localhost:6655/anthropic",
  model: "claude-opus-5-5",
  effort: "low",
  lang: "de-DE",
  autoConfirmSeconds: 4,
  answerPauseSeconds: 2.5,
  readQuestion: true,
  readAnswer: false,
  speakFeedback: true,
  speechRate: 1.1,
};

export const MODELS = {
  direct: [
    ["claude-opus-5-5", "Claude Opus 5.5 (beste Bewertung)"],
    ["claude-sonnet-5-5", "Claude Sonnet 5.5 (schneller, günstiger)"],
    ["claude-haiku-5-5", "Claude Haiku 5.5 (am schnellsten, am günstigsten)"],
  ],
  proxy: [
    ["claude-sonnet-4-6", "Claude Sonnet 4.6 (empfohlen)"],
    ["claude-opus-4-8", "Claude Opus 4.8 (gründlich, langsamer)"],
    ["claude-haiku-4-5", "Claude Haiku 4.5 (am schnellsten)"],
  ],
};
