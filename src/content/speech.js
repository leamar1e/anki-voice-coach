// Microphone (Web Speech recognition) and read-aloud (speechSynthesis).
// The mic is muted while the coach speaks, so it does not hear itself.

export function createSpeech({ getSettings, onFinal, onInterim, onBlocked, onChange }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;
  let speaking = false;

  const resume = () => {
    if (listening && !speaking) {
      try { recognition.start(); } catch { /* InvalidStateError: already running */ }
    }
  };

  function setup() {
    const rec = new SR();
    rec.lang = getSettings().lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      if (speaking) return;
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i];
        if (res.isFinal) onFinal(res[0].transcript.trim());
        else interim += res[0].transcript;
      }
      onInterim(interim);
    };
    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        listening = false;
        onBlocked("Mikrofon blockiert – erlaube den Zugriff in der Adressleiste.");
        onChange();
      }
    };
    // Chrome ends continuous recognition after silence; keep it going.
    rec.onend = resume;
    return rec;
  }

  function start() {
    if (!SR) {
      onBlocked("Spracherkennung wird von diesem Browser nicht unterstützt (bitte Chrome nutzen).");
      return;
    }
    recognition ??= setup();
    listening = true;
    resume();
    onChange();
  }

  function stop() {
    listening = false;
    recognition?.abort();
    onChange();
  }

  function pickVoice(lang) {
    const voices = speechSynthesis.getVoices();
    return voices.find((v) => v.lang === lang && /google|premium|enhanced/i.test(v.name))
      || voices.find((v) => v.lang === lang)
      || voices.find((v) => v.lang.startsWith(lang.slice(0, 2))) || null;
  }

  function speak(text) {
    return new Promise((resolve) => {
      if (!text) return resolve();
      const { lang, speechRate } = getSettings();
      speechSynthesis.cancel();
      speaking = true;
      recognition?.abort();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = speechRate;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        clearTimeout(safety);
        speaking = false;
        resume();
        resolve();
      };
      // Chrome sometimes never fires onend (long texts, no audio device),
      // which would freeze the session.
      const words = text.split(/\s+/).length;
      const safety = setTimeout(() => { speechSynthesis.cancel(); done(); }, (words / (2.2 * (speechRate || 1))) * 1000 + 4000);
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
    });
  }

  return {
    start,
    stop,
    speak,
    stopSpeaking: () => speechSynthesis.cancel(),
    get listening() { return listening; },
    setLang(lang) { if (recognition) recognition.lang = lang; },
  };
}
