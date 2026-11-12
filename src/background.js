// Service worker: holds the API key and talks to Claude.
// Bundled with esbuild into extension/background.js (npm run build).
import Anthropic from "@anthropic-ai/sdk";

export const DEFAULT_SETTINGS = {
  apiKey: "",
  // "direct" = api.anthropic.com with x-api-key; "proxy" = local gateway
  // (e.g. Hai Proxy) with Authorization: Bearer.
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

async function getSettings() {
  const stored = await chrome.storage.local.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

const GRADE_SCHEMA = {
  type: "object",
  properties: {
    rating: { type: "string", enum: ["again", "hard", "good", "easy"] },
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

function makeClient(settings, overrides = {}) {
  const s = { ...settings, ...overrides };
  const opts = { dangerouslyAllowBrowser: true }; // key stays in this extension; never sent to AnkiWeb
  if (s.connection === "proxy") {
    opts.baseURL = (s.baseUrl || "").replace(/\/+$/, "");
    opts.authToken = s.apiKey;
    opts.apiKey = null;
  } else {
    opts.apiKey = s.apiKey;
  }
  if (overrides.maxRetries !== undefined) opts.maxRetries = overrides.maxRetries;
  return new Anthropic(opts);
}

// Older models (Haiku 4.5, Sonnet 4.5 and earlier) reject output_config.effort.
const supportsEffort = (model) => !/haiku-4|sonnet-4-5|sonnet-4-0|opus-4-[01]|claude-3/.test(model);

// ------------------------------------------------------------ CLAUDE.md
// Learned grading rules live in chrome.storage as one Markdown document
// (shown, editable and exportable on the settings page). Layout:
//   ## Allgemeine Regeln        -> bullet list, applies to every card
//   ## Karten-Regeln
//   ### <card title>            -> bullet list, applies to that card only
const CLAUDE_MD_TEMPLATE = `# CLAUDE.md – Bewertungsregeln für Anki Voice Coach

Diese Regeln hat Claude aus deinem Feedback gelernt. Sie haben Vorrang vor dem genauen Wortlaut der Karten.
Du kannst sie hier frei bearbeiten. Lass die Überschriften (##, ###) so stehen.

## Allgemeine Regeln

## Karten-Regeln
`;

async function getClaudeMd() {
  const { claudeMd } = await chrome.storage.local.get({ claudeMd: "" });
  return claudeMd || CLAUDE_MD_TEMPLATE;
}

// One line per card, used as the ### heading and for matching.
export function cardTitle(front) {
  return String(front || "").replace(/\s+/g, " ").trim().slice(0, 160);
}

function sectionRange(lines, startIdx) {
  let end = lines.length;
  const level = lines[startIdx].match(/^#+/)[0].length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) { end = i; break; }
  }
  return end;
}

export function rulesForCard(md, front) {
  const lines = md.split("\n");
  const title = cardTitle(front);
  const out = { global: [], card: [] };
  lines.forEach((l, i) => {
    if (/^##\s+Allgemeine Regeln/i.test(l)) {
      out.global.push(...lines.slice(i + 1, sectionRange(lines, i)).filter((x) => /^\s*[-*•]/.test(x)));
    }
    const m = l.match(/^###\s+(.*)$/);
    if (m && cardTitle(m[1]) === title) {
      out.card.push(...lines.slice(i + 1, sectionRange(lines, i)).filter((x) => /^\s*[-*•]/.test(x)));
    }
  });
  return out;
}

export function appendRule(md, scope, front, rule) {
  const bullet = `- ${rule.replace(/\s+/g, " ").trim()}`;
  let lines = md.split("\n");
  const find = (re) => lines.findIndex((l) => re.test(l));
  if (find(/^##\s+Allgemeine Regeln/i) < 0) lines.push("", "## Allgemeine Regeln", "");
  if (find(/^##\s+Karten-Regeln/i) < 0) lines.push("", "## Karten-Regeln", "");
  if (scope === "global") {
    const i = find(/^##\s+Allgemeine Regeln/i);
    let end = sectionRange(lines, i);
    while (end > i + 1 && lines[end - 1].trim() === "") end--;
    lines.splice(end, 0, bullet);
  } else {
    const title = cardTitle(front);
    let h = lines.findIndex((l) => { const m = l.match(/^###\s+(.*)$/); return m && cardTitle(m[1]) === title; });
    if (h < 0) {
      const k = find(/^##\s+Karten-Regeln/i);
      let end = sectionRange(lines, k);
      while (end > k + 1 && lines[end - 1].trim() === "") end--;
      lines.splice(end, 0, "", `### ${title}`, bullet);
    } else {
      let end = sectionRange(lines, h);
      while (end > h + 1 && lines[end - 1].trim() === "") end--;
      lines.splice(end, 0, bullet);
    }
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

// ------------------------------------------------------------ Claude calls
async function callClaudeJson(settings, { system, userContent, schema }) {
  if (!settings.apiKey) {
    throw new Error("Kein API-Key/Token hinterlegt. Öffne die Einstellungen der Erweiterung.");
  }
  const client = makeClient(settings);
  const outputConfig = { format: { type: "json_schema", schema } };
  if (supportsEffort(settings.model)) outputConfig.effort = settings.effort;
  const params = {
    model: settings.model,
    max_tokens: 4000,
    system,
    output_config: outputConfig,
    messages: [{ role: "user", content: userContent }],
  };

  // Server-side refusal fallbacks: only on api.anthropic.com and only some models.
  const supportsFallbacks = settings.connection !== "proxy"
    && ["claude-opus-5-5", "claude-fable-5-1", "claude-sonnet-5-5", "claude-opus-5"].includes(settings.model);
  let response;
  try {
    response = supportsFallbacks
      ? await client.beta.messages.create({ ...params, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : await client.messages.create(params);
  } catch (err) {
    // A gateway may not know output_config – retry with the prompt-only JSON instruction.
    if (!(err instanceof Anthropic.BadRequestError)) throw err;
    const { output_config: _drop, ...plain } = params;
    response = await client.messages.create(plain);
  }
  if (response.stop_reason === "refusal") throw new Error("Claude hat die Anfrage abgelehnt.");
  const text = response.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Claude hat kein JSON geliefert.");
  return JSON.parse(m[0]);
}

function rulesBlock(rules) {
  if (!rules.global.length && !rules.card.length) return "";
  let s = "\n\nBEWERTUNGSREGELN DER LERNENDEN PERSON (aus ihrem früheren Feedback – haben Vorrang vor dem genauen Wortlaut der Rückseite):";
  if (rules.card.length) s += `\nFür genau diese Karte:\n${rules.card.join("\n")}`;
  if (rules.global.length) s += `\nFür alle Karten:\n${rules.global.join("\n")}`;
  return s;
}

const GRADE_JSON_HINT = `Antworte ausschließlich mit einem JSON-Objekt ohne Markdown: {"rating": "again" | "hard" | "good" | "easy", "correct": true | false, "reason": "…", "improve": "…", "feedback": "…", "explanation": "…"}. rating muss genau eines der vier englischen Wörter sein. Wenn eine Bewertungsregel angewendet wurde, erwähne das kurz in "reason".`;

async function grade({ front, back, answer, seconds }) {
  const settings = await getSettings();
  const rules = rulesForCard(await getClaudeMd(), front);
  const userContent = `VORDERSEITE:\n${front}\n\nRÜCKSEITE (Musterlösung):\n${back}${rulesBlock(rules)}\n\nGESPROCHENE ANTWORT:\n${answer || "(keine Antwort)"}\n\nBEDENKZEIT: ${Math.round(seconds)} Sekunden\n\n${GRADE_JSON_HINT}`;
  const r = await callClaudeJson(settings, { system: SYSTEM_PROMPT, userContent, schema: GRADE_SCHEMA });
  if (!["again", "hard", "good", "easy"].includes(r.rating)) throw new Error("Ungültige Bewertung von Claude.");
  return { correct: r.rating === "good" || r.rating === "easy", reason: "", improve: "", feedback: "", explanation: "", ...r, rulesApplied: rules.card.length + rules.global.length };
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

async function learn({ front, back, answer, feedback, previous }) {
  const settings = await getSettings();
  const userContent = `KARTE – VORDERSEITE:\n${front}\n\nRÜCKSEITE:\n${back}\n\nANTWORT DER PERSON:\n${answer || "(keine)"}\n\nBISHERIGE BEWERTUNG: ${previous?.rating || "?"} – ${previous?.reason || ""}\n\nFEEDBACK DER PERSON:\n${feedback}\n\nAntworte ausschließlich mit einem JSON-Objekt ohne Markdown: {"scope": "card" | "global", "rule": "…", "ack": "…"}.`;
  const r = await callClaudeJson(settings, { system: LEARN_PROMPT, userContent, schema: LEARN_SCHEMA });
  if (!r.rule) throw new Error("Claude hat keine Regel formuliert.");
  const scope = r.scope === "global" ? "global" : "card";
  const md = appendRule(await getClaudeMd(), scope, front, r.rule);
  await chrome.storage.local.set({ claudeMd: md });
  return { scope, rule: r.rule, ack: r.ack || "Alles klar, gemerkt." };
}

function describeError(err, settings) {
  const where = settings?.connection === "proxy" ? "Der Proxy" : "Anthropic";
  if (err instanceof Anthropic.AuthenticationError) return `${where} hat den Key/Token abgelehnt (401). In den Einstellungen „Verbindung testen“.`;
  if (err instanceof Anthropic.PermissionDeniedError) return "Keine Berechtigung für dieses Modell (403).";
  if (err instanceof Anthropic.NotFoundError) return "Modell oder Adresse nicht gefunden (404) – Modell/Proxy-URL prüfen.";
  if (err instanceof Anthropic.RateLimitError) return "Rate-Limit erreicht, kurz warten.";
  if (err instanceof Anthropic.BadRequestError) return `Anfrage abgelehnt (400): ${err.message}`;
  if (err instanceof Anthropic.APIConnectionError) {
    return settings?.connection === "proxy"
      ? `Keine Verbindung zum Proxy unter ${settings.baseUrl} – läuft er?`
      : "Keine Verbindung zu api.anthropic.com.";
  }
  return err?.message || String(err);
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "grade") {
    getSettings().then((settings) =>
      grade(msg.payload)
        .then((result) => sendResponse({ ok: true, result }))
        .catch((err) => sendResponse({ ok: false, error: describeError(err, settings) })));
    return true; // async response
  }
  if (msg?.type === "learn") {
    getSettings().then((settings) =>
      learn(msg.payload)
        .then(async (learned) => {
          // Re-grade the same answer with the new rule in place.
          const result = await grade(msg.payload);
          sendResponse({ ok: true, learned, result });
        })
        .catch((err) => sendResponse({ ok: false, error: describeError(err, settings) })));
    return true;
  }
  if (msg?.type === "getClaudeMd") {
    getClaudeMd().then((md) => sendResponse({ md }));
    return true;
  }
  if (msg?.type === "testKey") {
    // Tests the values currently typed in the options page (not yet saved).
    const s = { ...msg.settings };
    const client = makeClient(s, { maxRetries: 0 });
    client.messages.create({ model: s.model, max_tokens: 16, messages: [{ role: "user", content: "Sag nur: ok" }] })
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: describeError(err, s) }));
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
