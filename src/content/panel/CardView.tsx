import type { CoachState } from "../state";

// Question, what the microphone hears, the given answer and the solution.
export function CardView({ state }: { state: CoachState }) {
  const front = state.front.value;
  const heard = state.heard.value;
  const answer = state.answer.value;
  const back = state.back.value;
  // While answering, the heard text replaces the answer; afterwards it shows
  // spoken feedback and commands below the solution.
  const answering = state.phase.value === "asking";
  const showHeard = answering && heard.text;

  if (!front) {
    return <p class="empty">Der Coach liest die Karte vor, hört die Antwort und lässt Claude bewerten.</p>;
  }
  return (
    <section class="card" aria-label="Karte">
      <div>
        <p class="eyebrow">Frage</p>
        <p class="question">{front}</p>
      </div>
      {showHeard && (
        <p class="heard" data-interim={heard.interim}>
          „{heard.text}“
        </p>
      )}
      {answer && !showHeard && (
        <div>
          <p class="eyebrow">Antwort</p>
          <p class="answer">{answer}</p>
        </div>
      )}
      {back && (
        <div>
          <p class="eyebrow">Lösung</p>
          <p class="solution">{back}</p>
        </div>
      )}
      {!answering && heard.text && heard.text !== answer && (
        <p class="heard" data-interim={heard.interim}>
          Gehört: „{heard.text}“
        </p>
      )}
    </section>
  );
}
