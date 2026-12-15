// The coach's floating panel. It is rendered into a shadow root so AnkiWeb's
// CSS cannot touch it and the page's button search cannot find its buttons.
import { render } from "preact";
import { canRate } from "../../lib/session";
import type { Rating } from "../../lib/grading";
import type { CoachState } from "../state";
import css from "./panel.css?inline";
import { CardView } from "./CardView";
import { Composer } from "./Composer";
import { Header } from "./Header";
import { RatingBar } from "./RatingBar";
import { Stats } from "./Stats";
import { Verdict } from "./Verdict";

export interface PanelActions {
  onToggleMic: () => void;
  onStartPause: () => void;
  onOpenOptions: () => void;
  onRate: (rating: Rating) => void;
  // The user is reading or typing: stop the auto-confirm countdown.
  onHold: () => void;
  onTyping: () => void;
  onSubmit: (text: string) => void;
}

interface PanelProps {
  state: CoachState;
  actions: PanelActions;
}

function Panel({ state, actions }: PanelProps) {
  const result = state.result.value;
  return (
    <div class="panel" data-minimized={state.minimized.value}>
      <Header state={state} actions={actions} />
      {!state.minimized.value && (
        <>
          {/* Scrolling or clicking in the panel means the user is reading. */}
          <div class="body" onWheel={actions.onHold} onPointerDown={actions.onHold}>
            <CardView state={state} />
            {result && <Verdict result={result} learned={state.learned.value} />}
            <Stats stats={state.stats.value} />
          </div>
          {canRate(state.phase.value) && (
            <RatingBar suggested={result?.rating ?? null} countdown={state.countdown.value} onRate={actions.onRate} />
          )}
          <Composer phase={state.phase.value} onTyping={actions.onTyping} onFocus={actions.onHold} onSubmit={actions.onSubmit} />
        </>
      )}
    </div>
  );
}

// Returns the host element; the caller decides when to put it on the page.
export function createPanelHost(state: CoachState, actions: PanelActions): HTMLElement {
  const host = document.createElement("div");
  host.id = "anki-voice-coach-host";
  const shadow = host.attachShadow({ mode: "open" });
  render(
    <>
      <style>{css}</style>
      <Panel state={state} actions={actions} />
    </>,
    shadow,
  );
  return host;
}
