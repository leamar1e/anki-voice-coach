// Anki Voice Coach – content script for the AnkiWeb study page.
// Bundled with esbuild into extension/content.js (npm run build).
//   content/page.js    reads and clicks AnkiWeb's study page
//   content/speech.js  microphone and read-aloud
//   content/panel.js   the floating panel
//   content/coach.js   the study flow, on top of lib/session.js
import * as page from "./content/page.js";
import { createCoach } from "./content/coach.js";
import { createPanel } from "./content/panel.js";
import { createSpeech } from "./content/speech.js";
import { DEFAULT_SETTINGS } from "./lib/settings.js";

// The icon injects this script into tabs opened before the extension loaded,
// which may run it a second time.
if (!window.__ankiVoiceCoachLoaded) {
  window.__ankiVoiceCoachLoaded = true;
  main();
}

function main() {
  // The API key stays in the background worker; this only learns "set" or "".
  let settings = { ...DEFAULT_SETTINGS, apiKey: "" };
  const getSettings = () => settings;
  const send = (msg) => chrome.runtime.sendMessage(msg);

  // speech, panel and coach call into each other, so they are wired lazily.
  let coach = null;
  const speech = createSpeech({
    getSettings,
    onFinal: (text) => coach.handleInput(text),
    onInterim: (text) => ui.setHeard(text, true),
    onBlocked: (msg) => ui.setStatus(msg),
    onChange: () => ui.refresh(),
  });
  const ui = createPanel({
    getView: () => ({ listening: speech.listening, active: coach.session.active, phase: coach.session.phase, stats: coach.session.stats }),
    onMic: () => (speech.listening ? speech.stop() : speech.start()),
    onStartPause: () => coach.toggle(),
    onOptions: () => send({ type: "openOptions" }),
    onRate: (rating) => coach.rateByClick(rating),
    onHold: () => coach.holdCountdown(),
    onTyping: () => coach.onTyping(),
    onSubmitTyped: (text) => coach.handleInput(text, { typed: true }),
  });
  coach = createCoach({ page, speech, ui, send, getSettings });

  async function loadSettings() {
    try {
      const s = await send({ type: "getSettings" });
      if (s) settings = { ...settings, ...s };
      speech.setLang(settings.lang);
    } catch { /* context invalidated after the extension was reloaded */ }
  }
  chrome.storage.onChanged.addListener(loadSettings);

  const mount = () => {
    if (!document.body.contains(ui.host)) document.body.appendChild(ui.host);
  };
  // AnkiWeb is a single-page app, so keep checking whether we're on the study screen.
  const maybeMount = () => {
    if (page.pageState() !== "none" || /\/study/.test(location.pathname)) mount();
  };

  maybeMount();
  ui.refresh();
  setInterval(maybeMount, 1500);
  loadSettings().then(() => ui.refresh());
  speechSynthesis.getVoices(); // Chrome loads voices lazily

  // Toolbar icon and Alt+Shift+V.
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type !== "toggle") return false;
    mount();
    ui.expand();
    loadSettings().then(() => coach.toggle());
    sendResponse({ ok: true });
    return false;
  });

  // Hook for test/mock-ankiweb.html and the e2e tests.
  if (location.protocol === "file:" || location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    window.__avc = { onUtterance: coach.handleInput, session: coach.session, pageState: page.pageState, readCard: page.readCard, settings: getSettings };
  }
}
