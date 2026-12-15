export type Connection = "direct" | "proxy";
export type Effort = "low" | "medium" | "high";

export interface Settings {
  apiKey: string;
  // "direct": api.anthropic.com with x-api-key. "proxy": a local gateway that
  // speaks the Anthropic API, with Authorization: Bearer.
  connection: Connection;
  baseUrl: string;
  model: string;
  effort: Effort;
  lang: string;
  autoConfirmSeconds: number;
  answerPauseSeconds: number;
  readQuestion: boolean;
  readAnswer: boolean;
  speakFeedback: boolean;
  speechRate: number;
}

export const DEFAULT_SETTINGS: Settings = {
  apiKey: "",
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

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

export const MODELS: Record<Connection, Option[]> = {
  direct: [
    { value: "claude-opus-5-5", label: "Claude Opus 5.5" },
    { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
    { value: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
  ],
  // Gateways often lag behind the API, so older models are offered too.
  proxy: [
    { value: "claude-opus-5-5", label: "Claude Opus 5.5" },
    { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
    { value: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
    { value: "claude-opus-4-8", label: "Claude Opus 4.8" },
    { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
    { value: "claude-haiku-4-5", label: "Claude Haiku 4.5" },
  ],
};

export const LANGUAGES: Option[] = [
  { value: "de-DE", label: "Deutsch" },
  { value: "en-US", label: "Englisch (US)" },
  { value: "en-GB", label: "Englisch (UK)" },
  { value: "es-ES", label: "Spanisch" },
  { value: "fr-FR", label: "Französisch" },
  { value: "it-IT", label: "Italienisch" },
];

export const modelLabel = (model: string) =>
  [...MODELS.direct, ...MODELS.proxy].find((m) => m.value === model)?.label ?? model;

// Without an address the SDK would fall back to api.anthropic.com and send
// the proxy token there.
export function proxyBaseUrl(baseUrl: string | undefined): string {
  const url = String(baseUrl || "").trim().replace(/\/+$/, "");
  if (!url) throw new Error("Keine Proxy-Adresse eingetragen. Trag sie in den Einstellungen ein.");
  if (!/^https?:\/\//i.test(url)) throw new Error(`Die Proxy-Adresse muss mit http:// oder https:// beginnen: ${url}`);
  return url;
}

// A plain check of the key's shape, shown under the field.
export function apiKeyProblem(key: string): string | null {
  const trimmed = key.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith("sk-ant-api")) return "Ein Claude-API-Key beginnt mit „sk-ant-api…“. Für den Token eines Proxys „Lokaler Proxy“ wählen.";
  if (trimmed.length < 80) return `Der Key ist mit ${trimmed.length} Zeichen zu kurz. Wurde er vollständig kopiert?`;
  return null;
}
