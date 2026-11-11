// Service worker: holds the API key and talks to Claude.
// Bundled with esbuild into extension/background.js (npm run build).
import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_SETTINGS = {
  apiKey: "",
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

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

const GRADE_SCHEMA = {
  type: "object",
  properties: {
    rating: { type: "string", enum: ["again", "hard", "good", "easy"] },
    correct: { type: "boolean" },
    feedback: { type: "string" },
    explanation: { type: "string" },
  },
  required: ["rating", "correct", "feedback", "explanation"],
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

"feedback": ein bis zwei kurze Sätze zum Vorlesen (höchstens ca. 30 Wörter), direkt an die Person gerichtet, in der Sprache der Karte. Bei Fehlern: sag, was gefehlt hat oder falsch war. Keine Aufzählungen, kein Markdown.
"explanation": eine etwas ausführlichere Erklärung (3–6 Sätze), die beim Verstehen hilft – wird nur auf Nachfrage vorgelesen.`;

async function grade({ front, back, answer, seconds }) {
  const settings = await getSettings();
  if (!settings.apiKey) {
    throw new Error("Kein API-Key hinterlegt. Öffne die Einstellungen der Erweiterung.");
  }
  const client = new Anthropic({
    apiKey: settings.apiKey,
    dangerouslyAllowBrowser: true, // key stays in this extension; never sent to AnkiWeb
  });

  const userContent = `VORDERSEITE:\n${front}\n\nRÜCKSEITE (Musterlösung):\n${back}\n\nGESPROCHENE ANTWORT:\n${answer || "(keine Antwort)"}\n\nBEDENKZEIT: ${Math.round(seconds)} Sekunden`;

  const params = {
    model: settings.model,
    max_tokens: 4000,
    system: SYSTEM_PROMPT,
    output_config: {
      effort: settings.effort,
      format: { type: "json_schema", schema: GRADE_SCHEMA },
    },
    messages: [{ role: "user", content: userContent }],
  };

  // Server-side refusal fallbacks are only offered on some models.
  const supportsFallbacks = ["claude-opus-5-5", "claude-fable-5-1", "claude-sonnet-5-5", "claude-opus-5"].includes(settings.model);
  let response;
  if (supportsFallbacks) {
    response = await client.beta.messages.create({
      ...params,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
  } else {
    response = await client.messages.create(params);
  }

  if (response.stop_reason === "refusal") {
    throw new Error("Claude hat die Bewertung abgelehnt.");
  }
  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  const result = JSON.parse(text);
  return result;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "grade") {
    grade(msg.payload)
      .then((result) => sendResponse({ ok: true, result }))
      .catch((err) => {
        let message = err?.message || String(err);
        if (err instanceof Anthropic.AuthenticationError) message = "Anthropic hat den API-Key abgelehnt (401). In den Einstellungen auf „Key testen“ klicken.";
        else if (err instanceof Anthropic.PermissionDeniedError) message = "Der API-Key darf dieses Modell nicht nutzen (403).";
        else if (err instanceof Anthropic.NotFoundError) message = "Modell nicht gefunden (404) – anderes Modell in den Einstellungen wählen.";
        else if (err instanceof Anthropic.RateLimitError) message = "Rate-Limit erreicht, kurz warten.";
        else if (err instanceof Anthropic.APIConnectionError) message = "Keine Verbindung zur Claude-API.";
        sendResponse({ ok: false, error: message });
      });
    return true; // async response
  }
  if (msg?.type === "testKey") {
    (async () => {
      const s = await getSettings();
      const client = new Anthropic({ apiKey: msg.apiKey, dangerouslyAllowBrowser: true, maxRetries: 0 });
      await client.models.retrieve(msg.model || s.model);
    })()
      .then(() => sendResponse({ ok: true }))
      .catch((err) => {
        let message = err?.message || String(err);
        if (err instanceof Anthropic.AuthenticationError) message = "Key wird von Anthropic abgelehnt (401): falsch kopiert, gelöscht oder kein API-Key.";
        else if (err instanceof Anthropic.PermissionDeniedError) message = "Key gültig, aber keine Berechtigung für dieses Modell (403).";
        else if (err instanceof Anthropic.NotFoundError) message = "Key gültig, aber dieses Modell gibt es für dich nicht (404).";
        else if (err instanceof Anthropic.APIConnectionError) message = "Keine Verbindung zu api.anthropic.com.";
        sendResponse({ ok: false, error: message });
      });
    return true;
  }
  if (msg?.type === "getSettings") {
    getSettings().then((s) => sendResponse({ ...s, apiKey: s.apiKey ? "set" : "" }));
    return true;
  }
  if (msg?.type === "openOptions") {
    chrome.runtime.openOptionsPage();
  }
  return false;
});

// Toolbar icon: on an AnkiWeb tab show/start the coach (injecting the content
// script if the tab was opened before the extension was installed);
// everywhere else open the settings.
chrome.action.onClicked.addListener(async (tab) => {
  const isAnki = /^https:\/\/(ankiuser\.net|ankiweb\.net)\//.test(tab?.url || "");
  if (!isAnki) {
    chrome.runtime.openOptionsPage();
    return;
  }
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "toggle" });
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
    await chrome.tabs.sendMessage(tab.id, { type: "toggle" });
  }
});
