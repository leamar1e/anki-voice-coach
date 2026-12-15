// Service worker: holds the API key and talks to Claude.
// Bundled with esbuild into extension/background.js (npm run build).
import Anthropic, { type ClientOptions } from "@anthropic-ai/sdk";
import { appendRule, rulesBlock, rulesForCard } from "./lib/claudeMd";
import { RATINGS, extractJson, normalizeGrade, supportsEffort, supportsFallbacks } from "./lib/grading";
import { type Settings, proxyBaseUrl } from "./lib/settings";
import type { GradeRequest, LearnRequest, LearnedRule, Message, MessageType, Response } from "./messages";
import { readClaudeMd, readSettings, saveClaudeMd } from "./storage";

const GRADE_SCHEMA = {
  type: "object",
  properties: {
    rating: { type: "string", enum: RATINGS },
    correct: { type: "boolean" },
    reason: { type: "string" },
    improve: { type: "string" },
    feedback: { type: "string" },
    explanation: { type: "string" },
  },
  required: ["rating", "correct", "reason", "improve", "feedback", "explanation"],
  additionalProperties: false,
};

const SYSTEM_PROMPT = `Du bist ein strenger, aber fairer Lern-Coach für Anki-Karteikarten.
Die lernende Person sieht die Vorderseite einer Karte und spricht ihre Antwort. Die Antwort kommt aus einer Spracherkennung: Ignoriere Rechtschreibung, Groß-/Kleinschreibung, Füllwörter und typische Erkennungsfehler (gleich klingende Wörter, falsch erkannte Fachbegriffe), solange klar ist, was gemeint war.

Vergleiche die gesprochene Antwort inhaltlich mit der Rückseite und wähle genau eine Anki-Bewertung:
- "again": falsch, Kernaussage fehlt, "weiß nicht" oder nur geraten.
- "hard": teilweise richtig, wesentliche Lücken oder Ungenauigkeiten, oder nur mit großer Mühe/sehr langer Bedenkzeit.
- "good": inhaltlich richtig; kleine Lücken bei Nebensächlichem sind okay.
- "easy": vollständig, präzise und zügig beantwortet.
Die Bedenkzeit (Sekunden bis zur Antwort) ist ein Zusatzsignal: Sehr lange Bedenkzeit spricht eher für "hard" als für "easy".
Verlange nicht den exakten Wortlaut der Rückseite; die Bedeutung zählt. Enthält die Rückseite mehrere Punkte, prüfe, wie viele genannt wurden.

"reason": 1–3 Sätze, warum du genau diese Bewertung gewählt hast: Was war richtig, was fehlte oder war falsch – konkret auf die Antwort bezogen (z. B. „2 von 3 Punkten genannt, X fehlt“).
"improve": konkrete Hinweise, was die Person beim nächsten Mal besser machen oder sich merken soll (fehlende Begriffe, genauere Formulierung, Eselsbrücke). Bei "easy" kurz bestätigen, was gut war. Mehrere Hinweise als einzelne Zeilen, die mit "• " beginnen.
"feedback": ein bis zwei kurze Sätze zum Vorlesen (höchstens ca. 30 Wörter), direkt an die Person gerichtet, in der Sprache der Karte. Bei Fehlern: sag, was gefehlt hat oder falsch war. Keine Aufzählungen, kein Markdown.
"explanation": eine etwas ausführlichere Erklärung (3–6 Sätze), die beim Verstehen hilft – wird nur auf Nachfrage vorgelesen.`;

function makeClient(settings: Settings, { maxRetries }: { maxRetries?: number } = {}) {
  // Runs in the extension's service worker; the key never reaches AnkiWeb.
  const options: ClientOptions = { dangerouslyAllowBrowser: true };
  if (settings.connection === "proxy") {
    options.baseURL = proxyBaseUrl(settings.baseUrl);
    options.authToken = settings.apiKey;
    options.apiKey = null;
  } else {
    options.apiKey = settings.apiKey;
  }
  if (maxRetries !== undefined) options.maxRetries = maxRetries;
  return new Anthropic(options);
}

interface JsonRequest {
  system: string;
  userContent: string;
  schema: Record<string, unknown>;
}

async function callClaudeJson(settings: Settings, { system, userContent, schema }: JsonRequest) {
  if (!settings.apiKey) {
    throw new Error("Kein API-Key/Token hinterlegt. Öffne die Einstellungen der Erweiterung.");
  }
  const client = makeClient(settings);
  const outputConfig = {
    format: { type: "json_schema" as const, schema },
    ...(supportsEffort(settings.model) && { effort: settings.effort }),
  };
  const params = {
    model: settings.model,
    max_tokens: 4000,
    system,
    output_config: outputConfig,
    messages: [{ role: "user" as const, content: userContent }],
  };

  let response;
  try {
    response = supportsFallbacks(settings)
      ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : await client.messages.create(params);
  } catch (err) {
    // Some gateways reject output_config; the prompt asks for JSON as well.
    if (!(err instanceof Anthropic.BadRequestError)) throw err;
    const { output_config: _dropped, ...plain } = params;
    response = await client.messages.create(plain);
  }
  if (response.stop_reason === "refusal") throw new Error("Claude hat die Anfrage abgelehnt.");
  const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
  return extractJson(text);
}

const GRADE_JSON_HINT = `Antworte ausschließlich mit einem JSON-Objekt ohne Markdown: {"rating": "again" | "hard" | "good" | "easy", "correct": true | false, "reason": "…", "improve": "…", "feedback": "…", "explanation": "…"}. rating muss genau eines der vier englischen Wörter sein. Wenn eine Bewertungsregel angewendet wurde, erwähne das kurz in "reason".`;

async function grade({ front, back, answer, seconds }: GradeRequest) {
  const settings = await readSettings();
  const rules = rulesForCard(await readClaudeMd(), front);
  const userContent = `VORDERSEITE:\n${front}\n\nRÜCKSEITE (Musterlösung):\n${back}${rulesBlock(rules)}\n\nGESPROCHENE ANTWORT:\n${answer || "(keine Antwort)"}\n\nBEDENKZEIT: ${Math.round(seconds)} Sekunden\n\n${GRADE_JSON_HINT}`;
  const raw = await callClaudeJson(settings, { system: SYSTEM_PROMPT, userContent, schema: GRADE_SCHEMA });
  return normalizeGrade(raw, rules.card.length + rules.global.length);
}

const LEARN_SCHEMA = {
  type: "object",
  properties: {
    scope: { type: "string", enum: ["card", "global"] },
    rule: { type: "string" },
    ack: { type: "string" },
  },
  required: ["scope", "rule", "ack"],
  additionalProperties: false,
};

const LEARN_PROMPT = `Du pflegst die Bewertungsregeln (CLAUDE.md) eines Anki-Lern-Coachs. Die lernende Person gibt Feedback zu einer Bewertung, z. B. dass sie bestimmte Details nicht wissen muss oder dass eine andere Formulierung auch richtig ist.
Formuliere daraus genau EINE kurze, eindeutige Bewertungsregel (ein Satz, im Imperativ oder als Feststellung), die ein Bewerter später ohne Kontext versteht. Nenne konkrete Inhalte (z. B. "Jahreszahl 1983/85 ist nicht erforderlich"), nicht "das" oder "es".
"scope": "card", wenn die Regel nur diese Karte betrifft; "global", wenn die Person ausdrücklich etwas für alle Karten sagt (z. B. "generell", "immer", "bei allen Karten", "nie").
"ack": ein kurzer Satz zum Vorlesen, der bestätigt, was du dir gemerkt hast.`;

async function learn({ front, back, answer, feedback, previous }: LearnRequest): Promise<LearnedRule> {
  const settings = await readSettings();
  const userContent = `KARTE – VORDERSEITE:\n${front}\n\nRÜCKSEITE:\n${back}\n\nANTWORT DER PERSON:\n${answer || "(keine)"}\n\nBISHERIGE BEWERTUNG: ${previous?.rating || "?"} – ${previous?.reason || ""}\n\nFEEDBACK DER PERSON:\n${feedback}\n\nAntworte ausschließlich mit einem JSON-Objekt ohne Markdown: {"scope": "card" | "global", "rule": "…", "ack": "…"}.`;
  const raw = await callClaudeJson(settings, { system: LEARN_PROMPT, userContent, schema: LEARN_SCHEMA });
  if (typeof raw.rule !== "string" || !raw.rule) throw new Error("Claude hat keine Regel formuliert.");
  const scope = raw.scope === "global" ? "global" : "card";
  const md = appendRule(await readClaudeMd(), scope, front, raw.rule);
  await saveClaudeMd(md);
  return { scope, rule: raw.rule, ack: typeof raw.ack === "string" && raw.ack ? raw.ack : "Alles klar, gemerkt." };
}

function describeError(err: unknown, settings: Settings): string {
  const where = settings.connection === "proxy" ? "Der Proxy" : "Anthropic";
  if (err instanceof Anthropic.AuthenticationError) return `${where} hat den Key/Token abgelehnt (401). In den Einstellungen „Verbindung testen“.`;
  if (err instanceof Anthropic.PermissionDeniedError) return "Keine Berechtigung für dieses Modell (403).";
  if (err instanceof Anthropic.NotFoundError) return "Modell oder Adresse nicht gefunden (404) – Modell/Proxy-URL prüfen.";
  if (err instanceof Anthropic.RateLimitError) return "Rate-Limit erreicht, kurz warten.";
  if (err instanceof Anthropic.BadRequestError) return `Anfrage abgelehnt (400): ${err.message}`;
  if (err instanceof Anthropic.APIConnectionError) {
    return settings.connection === "proxy"
      ? `Keine Verbindung zum Proxy unter ${settings.baseUrl} – läuft er?`
      : "Keine Verbindung zu api.anthropic.com.";
  }
  return err instanceof Error ? err.message : String(err);
}

async function testConnection(settings: Settings) {
  const client = makeClient(settings, { maxRetries: 0 });
  await client.messages.create({ model: settings.model, max_tokens: 16, messages: [{ role: "user", content: "Sag nur: ok" }] });
}

async function handle(message: Message): Promise<Response<MessageType>> {
  switch (message.type) {
    case "grade":
      return { ok: true, result: await grade(message.payload) };
    case "learn": {
      const learned = await learn(message.payload);
      return { ok: true, learned, result: await grade(message.payload) };
    }
    case "testKey":
      await testConnection(message.settings);
      return { ok: true };
    case "getSettings": {
      const settings = await readSettings();
      return { ...settings, apiKey: settings.apiKey ? "set" : "" };
    }
  }
}

chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
  if (message.type === "openOptions") {
    chrome.runtime.openOptionsPage();
    return false;
  }
  handle(message)
    .then(sendResponse)
    .catch(async (err) => {
      const settings = message.type === "testKey" ? message.settings : await readSettings();
      sendResponse({ ok: false, error: describeError(err, settings) });
    });
  return true; // keep the channel open for the async reply
});

// On AnkiWeb the icon starts/pauses the coach, elsewhere it opens the settings.
// Tabs opened before the extension was installed have no content script yet.
chrome.action.onClicked.addListener(async (tab) => {
  const isAnki = /^https:\/\/(ankiuser\.net|ankiweb\.net)\//.test(tab.url || "");
  if (!isAnki || tab.id === undefined) {
    chrome.runtime.openOptionsPage();
    return;
  }
  const toggle: Message<"toggle"> = { type: "toggle" };
  try {
    await chrome.tabs.sendMessage(tab.id, toggle);
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    await chrome.tabs.sendMessage(tab.id, toggle);
  }
});
