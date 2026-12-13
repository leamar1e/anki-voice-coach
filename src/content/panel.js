// The coach's floating panel. It lives in a shadow root so AnkiWeb's CSS
// cannot touch it and the page's button search cannot find its buttons.

const RATING_EN = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
export const RATING_LABEL = { again: "Nochmal", hard: "Schwer", good: "Gut", easy: "Einfach" };

const TEMPLATE = `
<style>
  :host { all: initial; }
  [hidden] { display: none !important; }
  .panel { position: fixed; right: 16px; bottom: 16px; width: min(400px, calc(100vw - 32px)); max-height: calc(100vh - 32px);
    display: flex; flex-direction: column; z-index: 2147483647;
    font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #1d1d1f;
    background: #fff; border: 1px solid #d9d9e0; border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.15); overflow: hidden; }
  .head { display: flex; align-items: center; gap: 8px; padding: 10px 12px; background: #f5f5f7; border-bottom: 1px solid #e5e5ea; flex: none; }
  .title { font-weight: 600; flex: 1; }
  .dot { width: 10px; height: 10px; border-radius: 50%; background: #c7c7cc; }
  .dot.on { background: #e5484d; animation: pulse 1.4s infinite; }
  @keyframes pulse { 50% { opacity: .35; } }
  button { font: inherit; border: 1px solid #d1d1d6; background: #fff; color: inherit; border-radius: 8px; padding: 4px 10px; cursor: pointer; }
  button.primary { background: #1d1d1f; color: #fff; border-color: #1d1d1f; }
  .body { padding: 10px 12px; display: grid; gap: 10px; overflow: auto; flex: 1 1 auto; min-height: 0; }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #8e8e93; margin-bottom: 2px; }
  .box { white-space: pre-wrap; word-break: break-word; }
  .heard { color: #636366; font-style: italic; min-height: 1.4em; }
  .status { font-size: 13px; color: #3a3a3c; }
  .result { border-radius: 10px; padding: 10px 12px; display: grid; gap: 8px; border: 1px solid transparent; }
  .r-again { background: #fde8e8; border-color: #f3b8b8; } .r-hard { background: #fff3dc; border-color: #f1d28f; }
  .r-good { background: #e3f5e8; border-color: #a9dcb8; } .r-easy { background: #e3eefd; border-color: #a8c6f0; }
  .verdict { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
  .badge { font-weight: 700; font-size: 16px; }
  .correct { font-size: 12px; color: #636366; }
  .section .label { color: #6e6e73; }
  details summary { cursor: pointer; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; color: #6e6e73; }
  details .box { margin-top: 4px; }
  .rate-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .rate-row button { padding: 6px 4px; font-size: 13px; }
  .rate-row button.suggested { font-weight: 700; outline: 2px solid currentColor; outline-offset: -2px; }
  .rate-row .again { color: #b42318; } .rate-row .hard { color: #9a6700; } .rate-row .good { color: #1a7f37; } .rate-row .easy { color: #0b5cad; }
  .stats { font-size: 12px; color: #8e8e93; }
  .rules-note { font-size: 12px; color: #636366; }
  .s-learned .box { font-weight: 600; }
  .foot { flex: none; border-top: 1px solid #e5e5ea; padding: 8px 12px; display: grid; gap: 4px; }
  .row { display: flex; gap: 6px; align-items: flex-end; }
  textarea { font: inherit; flex: 1; min-width: 0; resize: none; overflow-y: hidden; border: 1px solid #d1d1d6; border-radius: 8px;
    padding: 6px 8px; min-height: 1.45em; max-height: 40vh; box-sizing: content-box; color: inherit; background: #fff; }
  .foot-hint { font-size: 11px; color: #8e8e93; }
  .min .body, .min .foot { display: none; }
  @media (prefers-color-scheme: dark) {
    .panel { background: #1c1c1e; color: #f2f2f7; border-color: #3a3a3c; }
    .head { background: #2c2c2e; border-color: #3a3a3c; } .foot { border-color: #3a3a3c; }
    button, textarea { background: #2c2c2e; color: #f2f2f7; border-color: #48484a; }
    button.primary { background: #f2f2f7; color: #1c1c1e; }
    .status { color: #d1d1d6; } .heard, .correct { color: #aeaeb2; }
    .r-again { background: #4a1f22; border-color: #7a2e33; } .r-hard { background: #4a3a14; border-color: #7a6020; }
    .r-good { background: #173d24; border-color: #2a6a3e; } .r-easy { background: #172f4d; border-color: #2a5288; }
    .rate-row .again { color: #ff8a80; } .rate-row .hard { color: #ffd166; } .rate-row .good { color: #7ee2a0; } .rate-row .easy { color: #8ab8ff; }
  }
</style>
<div class="panel">
  <div class="head">
    <span class="dot"></span>
    <span class="title">Voice Coach</span>
    <button class="mic" title="Mikrofon an/aus">Mikro</button>
    <button class="start primary">Start</button>
    <button class="opts" title="Einstellungen">⚙</button>
    <button class="min-btn" title="Minimieren">–</button>
  </div>
  <div class="body">
    <div class="status">Sag „Start“ oder klicke auf Start.</div>
    <div><div class="label">Gehört</div><div class="heard"></div></div>
    <div class="q-wrap" hidden><div class="label">Frage</div><div class="box q"></div></div>
    <div class="a-wrap" hidden><div class="label">Deine Antwort</div><div class="box a"></div></div>
    <div class="b-wrap" hidden><div class="label">Lösung</div><div class="box b"></div></div>
    <div class="result" hidden>
      <div class="verdict"><span class="badge"></span><span class="correct"></span></div>
      <div class="section s-reason"><div class="label">Warum diese Bewertung</div><div class="box reason"></div></div>
      <div class="section s-improve"><div class="label">Das kannst du verbessern</div><div class="box improve"></div></div>
      <div class="section s-learned" hidden><div class="label">Neu gemerkt (CLAUDE.md)</div><div class="box learned"></div></div>
      <div class="section s-rules" hidden><div class="box rules-note"></div></div>
      <details class="s-expl" open><summary>Erklärung</summary><div class="box expl"></div></details>
      <div class="rate-row">
        <button class="again" data-r="again">Again</button>
        <button class="hard" data-r="hard">Hard</button>
        <button class="good" data-r="good">Good</button>
        <button class="easy" data-r="easy">Easy</button>
      </div>
    </div>
    <div class="stats"></div>
  </div>
  <div class="foot">
    <div class="row">
      <textarea class="typed" rows="1" placeholder="Antwort tippen …"></textarea>
      <button class="send" title="Abschicken (Enter)">↵</button>
    </div>
    <div class="foot-hint">Enter = abschicken · Shift+Enter = neue Zeile</div>
  </div>
</div>`;

// getView() -> { listening, active, phase, stats }
export function createPanel({ getView, onMic, onStartPause, onOptions, onRate, onHold, onTyping, onSubmitTyped }) {
  const host = document.createElement("div");
  host.id = "anki-voice-coach-host";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = TEMPLATE;
  const $ = (s) => shadow.querySelector(s);

  const ui = {
    host,
    expand: () => $(".panel").classList.remove("min"),
    setStatus: (t) => { $(".status").textContent = t; },
    setHeard: (t, interim) => { $(".heard").textContent = t ? (interim ? `${t} …` : `„${t}“`) : ""; },
    showCard: (front) => { $(".q").textContent = front; $(".q-wrap").hidden = !front; $(".b-wrap").hidden = true; },
    showBack: (back) => { $(".b").textContent = back; $(".b-wrap").hidden = !back; },
    setAnswer: (a) => { $(".a").textContent = a; $(".a-wrap").hidden = !a; },
    setLearned: (l) => {
      $(".s-learned").hidden = !l;
      if (l) $(".learned").textContent = `${l.scope === "global" ? "Für alle Karten" : "Für diese Karte"}: ${l.rule}`;
    },
    setResult: (r) => {
      ui.setLearned(null);
      const el = $(".result");
      el.hidden = !r;
      if (!r) return;
      $(".s-rules").hidden = !r.rulesApplied;
      $(".rules-note").textContent = `${r.rulesApplied} gemerkte Regel${r.rulesApplied > 1 ? "n" : ""} berücksichtigt`;
      el.className = `result r-${r.rating}`;
      $(".badge").textContent = `${RATING_EN[r.rating]} · ${RATING_LABEL[r.rating]}`;
      $(".correct").textContent = r.correct ? "✓ inhaltlich richtig" : "✗ noch nicht richtig";
      const reason = r.reason || r.feedback || "";
      $(".reason").textContent = reason;
      $(".s-reason").hidden = !reason;
      $(".improve").textContent = r.improve || "";
      $(".s-improve").hidden = !r.improve;
      $(".expl").textContent = r.explanation || "";
      $(".s-expl").hidden = !r.explanation;
      shadow.querySelectorAll(".rate-row button").forEach((b) => b.classList.toggle("suggested", b.dataset.r === r.rating));
      requestAnimationFrame(() => el.scrollIntoView({ block: "start", behavior: "smooth" }));
    },
    refresh: () => {
      const { listening, active, phase, stats: s } = getView();
      $(".dot").classList.toggle("on", listening);
      $(".mic").textContent = listening ? "Mikro an" : "Mikro aus";
      $(".start").textContent = active ? "Pause" : "Start";
      const total = s.again + s.hard + s.good + s.easy;
      $(".stats").textContent = total ? `Heute: ${total} Karten · Nochmal ${s.again} · Schwer ${s.hard} · Gut ${s.good} · Einfach ${s.easy}` : "";
      $(".typed").placeholder = phase === "confirming" ? "Feedback an Claude (z. B. „Jahreszahl muss ich nicht wissen“) oder Befehl …" : "Antwort tippen …";
    },
  };

  $(".mic").addEventListener("click", onMic);
  $(".start").addEventListener("click", onStartPause);
  $(".opts").addEventListener("click", onOptions);
  $(".min-btn").addEventListener("click", () => $(".panel").classList.toggle("min"));
  shadow.querySelectorAll(".rate-row button").forEach((b) => b.addEventListener("click", () => onRate(b.dataset.r)));

  // Scrolling or clicking in the panel means the user is reading.
  $(".body").addEventListener("wheel", onHold, { passive: true });
  $(".body").addEventListener("pointerdown", (e) => { if (!e.target.closest?.(".rate-row")) onHold(); });

  const typed = $(".typed");
  const autoGrow = () => {
    typed.style.height = "auto";
    typed.style.height = `${typed.scrollHeight - 12}px`; // scrollHeight includes the 2×6px padding
    typed.style.overflowY = typed.scrollHeight > window.innerHeight * 0.4 ? "auto" : "hidden";
  };
  typed.addEventListener("input", () => { autoGrow(); onTyping(); });
  typed.addEventListener("focus", onHold);
  const submit = () => {
    const v = typed.value.trim();
    typed.value = "";
    autoGrow();
    if (v) onSubmitTyped(v);
  };
  $(".send").addEventListener("click", submit);
  // AnkiWeb reacts to space and 1–4 on the document.
  for (const ev of ["keydown", "keyup", "keypress"]) typed.addEventListener(ev, (e) => e.stopPropagation());
  typed.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
  });

  return ui;
}
