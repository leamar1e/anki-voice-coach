import { RATINGS, RATING_NAME, type Rating } from "../../lib/grading";

export function Stats({ stats }: { stats: Record<Rating, number> }) {
  const total = RATINGS.reduce((sum, rating) => sum + stats[rating], 0);
  if (!total) return null;
  const breakdown = RATINGS.filter((rating) => stats[rating] > 0).map((rating) => `${RATING_NAME[rating]} ${stats[rating]}`);
  return (
    <p class="footnote stats">
      Heute {total === 1 ? "1 Karte" : `${total} Karten`} · {breakdown.join(" · ")}
    </p>
  );
}
