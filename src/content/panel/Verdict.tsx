import { Check, ChevronRight, X } from "lucide-preact";
import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";
import { type GradeResult, RATING_NAME } from "../../lib/grading";
import type { LearnedRule } from "../../messages";

// Claude writes tips as lines starting with "• ".
const tipsOf = (text: string) => text.split("\n").map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim()).filter(Boolean);

function Disclosure({ title, hint, children }: { title: string; hint?: string; children: ComponentChildren }) {
  return (
    <details class="disclosure">
      <summary>
        {title}
        <span class="disclosure-hint">
          {hint}
          <ChevronRight size={14} aria-hidden="true" />
        </span>
      </summary>
      <div class="disclosure-body">{children}</div>
    </details>
  );
}

interface VerdictProps {
  result: GradeResult;
  learned: LearnedRule | null;
}

export function Verdict({ result, learned }: VerdictProps) {
  const section = useRef<HTMLElement>(null);
  // A long card pushes the verdict below the fold; bring each new one up.
  useEffect(() => section.current?.scrollIntoView({ block: "start", behavior: "smooth" }), [result]);
  const tips = tipsOf(result.improve);
  const reason = result.reason || result.feedback;
  return (
    <section ref={section} class="verdict" data-rating={result.rating} aria-label="Bewertung von Claude">
      <div class="grade">
        <h2 class="grade-word">{RATING_NAME[result.rating]}</h2>
        <span class="grade-check">
          {result.correct ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
          {result.correct ? "richtig" : "noch nicht richtig"}
        </span>
      </div>
      {learned && (
        <div class="rule">
          <p class="eyebrow">Neue Regel für {learned.scope === "global" ? "alle Karten" : "diese Karte"}</p>
          <p>{learned.rule}</p>
        </div>
      )}
      {reason && <p class="reason">{reason}</p>}
      {result.rulesApplied > 0 && (
        <p class="footnote">
          {result.rulesApplied === 1 ? "1 gemerkte Regel berücksichtigt" : `${result.rulesApplied} gemerkte Regeln berücksichtigt`}
        </p>
      )}
      {tips.length > 0 && (
        <Disclosure title="Verbesserungen" hint={tips.length === 1 ? "1 Tipp" : `${tips.length} Tipps`}>
          <ul>{tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
        </Disclosure>
      )}
      {result.explanation && (
        <Disclosure title="Erklärung">
          <p>{result.explanation}</p>
        </Disclosure>
      )}
    </section>
  );
}
