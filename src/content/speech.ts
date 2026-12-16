// Microphone (Web Speech recognition) and read-aloud (speechSynthesis).
// The mic is muted while the coach speaks, so it does not hear itself.
import type { Settings } from "../lib/settings";

interface SpeechOptions {
  getSettings: () => Settings;
  onFinal: (text: string) => void;
  onInterim: (text: string) => void;
  onBlocked: (message: string) => void;
  onListeningChange: (listening: boolean) => void;
}

export type Speech = ReturnType<typeof createSpeech>;

// Chrome sometimes never fires onend (long texts, no audio device), which
// would freeze the session. This is a generous estimate of the speaking time.
const speakingTimeout = (text: string, rate: number) => (text.split(/\s+/).length / (2.2 * (rate || 1))) * 1000 + 4000;

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const voices = speechSynthesis.getVoices();
  return voices.find((v) => v.lang === lang && /google|premium|enhanced/i.test(v.name))
    ?? voices.find((v) => v.lang === lang)
    ?? voices.find((v) => v.lang.startsWith(lang.slice(0, 2)))
    ?? null;
}

export function createSpeech({ getSettings, onFinal, onInterim, onBlocked, onListeningChange }: SpeechOptions) {
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  let recognition: SpeechRecognition | null = null;
  let listening = false;
  let speaking = false;

  const setListening = (value: boolean) => {
    listening = value;
    onListeningChange(value);
  };

  const resume = () => {
    if (!listening || speaking) return;
    try {
      recognition?.start();
    } catch {
      // InvalidStateError: already running
    }
  };

  function setup(): SpeechRecognition {
    const rec = new Recognition();
    rec.lang = getSettings().lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (event) => {
      if (speaking) return;
      let interim = "";
      // Chrome's result list is array-like but not iterable, so no spread.
      for (const result of Array.from(event.results).slice(event.resultIndex)) {
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) onFinal(transcript.trim());
        else interim += transcript;
      }
      // An empty interim right after a final result would blank the heard text.
      if (interim) onInterim(interim);
    };
    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setListening(false);
        onBlocked("Mikrofon blockiert – Zugriff in der Adressleiste erlauben.");
      }
    };
    // Chrome ends continuous recognition after silence; keep it going.
    rec.onend = resume;
    return rec;
  }

  function start() {
    if (!Recognition) {
      onBlocked("Dieser Browser unterstützt keine Spracherkennung. Bitte Chrome nutzen.");
      return;
    }
    recognition ??= setup();
    setListening(true);
    resume();
  }

  function stop() {
    setListening(false);
    recognition?.abort();
  }

  function speak(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (!text) return resolve();
      const { lang, speechRate } = getSettings();
      speechSynthesis.cancel();
      speaking = true;
      recognition?.abort();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = speechRate;
      utterance.voice = pickVoice(lang);

      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safety);
        speaking = false;
        resume();
        resolve();
      };
      const safety = setTimeout(() => {
        speechSynthesis.cancel();
        done();
      }, speakingTimeout(text, speechRate));
      utterance.onend = done;
      utterance.onerror = done;
      speechSynthesis.speak(utterance);
    });
  }

  return {
    start,
    stop,
    toggle: () => (listening ? stop() : start()),
    speak,
    stopSpeaking: () => speechSynthesis.cancel(),
    get listening() {
      return listening;
    },
    setLang(lang: string) {
      if (recognition) recognition.lang = lang;
    },
  };
}
