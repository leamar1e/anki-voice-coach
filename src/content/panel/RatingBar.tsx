import clsx from "clsx";
import { RATINGS, RATING_NAME, type Rating } from "../../lib/grading";
import type { Countdown } from "../state";

// How full Claude's suggestion is once the current second has passed. The
// fill animates over that second, so it moves smoothly towards 100 %.
const progressAfterTick = ({ total, left }: Countdown) => ((total - left + 1) / total) * 100;

interface RatingBarProps {
  suggested: Rating | null;
  countdown: Countdown | null;
  onRate: (rating: Rating) => void;
}

// AnkiWeb's four ease buttons. Claude's suggestion is outlined and fills up
// while the auto-confirm countdown runs.
export function RatingBar({ suggested, countdown, onRate }: RatingBarProps) {
  return (
    <div class="rating-bar" role="group" aria-label="Bewertung wählen">
      {RATINGS.map((rating) => {
        const isSuggested = rating === suggested;
        const progress = isSuggested && countdown ? progressAfterTick(countdown) : 0;
        return (
          <button
            key={rating}
            type="button"
            class={clsx("rating", isSuggested && "suggested")}
            data-rating={rating}
            aria-label={isSuggested ? `${RATING_NAME[rating]}, Vorschlag von Claude` : RATING_NAME[rating]}
            style={{ "--progress": `${progress}%` }}
            onClick={() => onRate(rating)}
          >
            {RATING_NAME[rating]}
          </button>
        );
      })}
    </div>
  );
}
