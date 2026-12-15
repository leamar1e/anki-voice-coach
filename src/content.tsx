// Anki Voice Coach – content script for the AnkiWeb study page.
// Bundled with esbuild into extension/content.js (npm run build).
//   content/page.ts    reads and clicks AnkiWeb's study page
//   content/speech.ts  microphone and read-aloud
//   content/state.ts   what the panel shows, as signals
//   content/panel/     the floating panel (Preact)
//   content/coach.ts   the study flow, on top of lib/session.ts
import * as page from "./content/page";
import { createCoach } from "./content/coach";
import { createPanelHost } from "./content/panel/Panel";
import { createSpeech } from "./content/speech";
import { createCoachState } from "./content/state";
import { DEFAULT_SETTINGS, type Settings } from "./lib/settings";
import { type Message, sendMessage } from "./messages";

declare global {
  interface Window {
    __ankiVoiceCoachLoaded?: boolean;
    // Hook for test/mock-ankiweb.html and the e2e tests.
    __avc?: unknown;
  }
}

// The icon injects this script into tabs opened before the extension loaded,
// which may run it a second time.
if (!window.__ankiVoiceCoachLoaded) {
  window.__ankiVoiceCoachLoaded = true;
  main();
}

function main() {
  // The API key stays in the background worker; this only learns "set" or "".
  let settings: Settings = { ...DEFAULT_SETTINGS, apiKey: "" };
  const getSettings = () => settings;
  const state = createCoachState();

  // The speech callbacks run later, once the coach below exists.
  const speech = createSpeech({
    getSettings,
    onFinal: (text) => coach.handleInput(text),
    onInterim: (text) => (state.heard.value = { text, interim: true }),
    onBlocked: (message) => (state.status.value = message),
    onListeningChange: (listening) => (state.listening.value = listening),
  });
  const coach = createCoach({ page, speech, state, send: sendMessage, getSettings });

  const host = createPanelHost(state, {
    onToggleMic: speech.toggle,
    onStartPause: coach.toggle,
    onOpenOptions: () => sendMessage({ type: "openOptions" }),
    onRate: coach.rateByClick,
    onHold: coach.holdCountdown,
    onTyping: coach.onTyping,
    onSubmit: (text) => coach.handleInput(text, { typed: true }),
  });

  async function loadSettings() {
    try {
      settings = { ...settings, ...(await sendMessage({ type: "getSettings" })) };
      speech.setLang(settings.lang);
    } catch {
      // Context invalidated after the extension was reloaded.
    }
  }
  chrome.storage.onChanged.addListener(loadSettings);
  loadSettings();

  const mount = () => {
    if (!document.body.contains(host)) document.body.appendChild(host);
  };
  // AnkiWeb is a single-page app, so keep checking whether we're on the study screen.
  const mountOnStudyScreen = () => {
    if (page.pageState() !== "none" || /\/study/.test(location.pathname)) mount();
  };
  mountOnStudyScreen();
  setInterval(mountOnStudyScreen, 1500);
  speechSynthesis.getVoices(); // Chrome loads voices lazily

  // Toolbar icon and Alt+Shift+V.
  chrome.runtime.onMessage.addListener((message: Message, _sender, sendResponse) => {
    if (message.type !== "toggle") return false;
    mount();
    state.minimized.value = false;
    loadSettings().then(coach.toggle);
    sendResponse({ ok: true });
    return false;
  });

  if (location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname)) {
    window.__avc = { onUtterance: coach.handleInput, session: coach.session, pageState: page.pageState, readCard: page.readCard, settings: getSettings };
  }
}
