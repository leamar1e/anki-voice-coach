export const DEFAULT_SETTINGS = {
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
  speechRate: 1.1,
};

export const MODELS = {
  direct: [
    ["claude-opus-5-5", "Claude Opus 5.5 (beste Bewertung)"],
    ["claude-sonnet-5-5", "Claude Sonnet 5.5 (schneller, günstiger)"],
    ["claude-haiku-5-5", "Claude Haiku 5.5 (am schnellsten, am günstigsten)"],
  ],
  // Gateways often lag behind the API, so older models are offered too.
  proxy: [
    ["claude-opus-5-5", "Claude Opus 5.5"],
    ["claude-sonnet-5-5", "Claude Sonnet 5.5"],
    ["claude-haiku-5-5", "Claude Haiku 5.5"],
    ["claude-opus-4-8", "Claude Opus 4.8"],
    ["claude-sonnet-4-6", "Claude Sonnet 4.6"],
    ["claude-haiku-4-5", "Claude Haiku 4.5"],
  ],
};

// Without an address the SDK would fall back to api.anthropic.com and send
// the proxy token there.
export function proxyBaseUrl(baseUrl) {
  const url = String(baseUrl || "").trim().replace(/\/+$/, "");
  if (!url) throw new Error("Keine Proxy-Adresse eingetragen. Trag sie in den Einstellungen ein.");
  if (!/^https?:\/\//i.test(url)) throw new Error(`Die Proxy-Adresse muss mit http:// oder https:// beginnen: ${url}`);
  return url;
}
