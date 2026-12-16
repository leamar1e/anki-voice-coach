import { Minus, Pause, Play, Settings, ChevronUp } from "lucide-preact";
import type { CoachState } from "../state";
import type { PanelActions } from "./Panel";
import { IconButton } from "./IconButton";

// The large line in the header: what the coach is doing right now.
function phaseTitle(state: CoachState): string {
  const countdown = state.countdown.value;
  switch (state.phase.value) {
    case "idle": return state.active.value ? "Keine Karte" : "Bereit";
    case "asking": return state.listening.value ? "Hört zu" : "Mikrofon aus";
    case "grading": return "Bewertet …";
    case "learning": return "Lernt dazu …";
    case "rating": return "Nächste Karte …";
    case "confirming":
      if (countdown) return `Übernimmt in ${countdown.left} s`;
      return state.learned.value ? "Regel gemerkt" : "Bewertung prüfen";
  }
}

// Five bars that move while the microphone is on. Doubles as the mic switch.
function MicMeter({ listening, onToggle }: { listening: boolean; onToggle: () => void }) {
  return (
    <button
      class="mic"
      type="button"
      aria-pressed={listening}
      aria-label={listening ? "Mikrofon ausschalten" : "Mikrofon einschalten"}
      title={listening ? "Mikrofon ausschalten" : "Mikrofon einschalten"}
      onClick={onToggle}
    >
      {[0, 1, 2, 3, 4].map((bar) => <i key={bar} />)}
    </button>
  );
}

interface HeaderProps {
  state: CoachState;
  actions: PanelActions;
}

export function Header({ state, actions }: HeaderProps) {
  const minimized = state.minimized.value;
  const active = state.active.value;
  return (
    <header class="head">
      <MicMeter listening={state.listening.value} onToggle={actions.onToggleMic} />
      {/* Only the status line is announced; the title ticks every second during the countdown. */}
      <div class="phase">
        <strong>{phaseTitle(state)}</strong>
        <span role="status">{state.status.value}</span>
      </div>
      <IconButton label="Einstellungen" icon={Settings} onClick={actions.onOpenOptions} />
      <IconButton
        label={minimized ? "Aufklappen" : "Minimieren"}
        icon={minimized ? ChevronUp : Minus}
        onClick={() => (state.minimized.value = !minimized)}
      />
      <IconButton label={active ? "Pause" : "Start"} icon={active ? Pause : Play} onClick={actions.onStartPause} prominent={!active} />
    </header>
  );
}
