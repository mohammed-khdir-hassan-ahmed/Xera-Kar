import { Star } from "lucide-react";
import { formatRating, toKuDigits } from "@/lib/format";
import { cn } from "@/lib/utils";

interface RatingProps {
  rating: number;
  reviewsCount?: number;
  className?: string;
  /** Show five stars instead of a single compact star. */
  showStars?: boolean;
}

export function Rating({ rating, reviewsCount, className, showStars = false }: RatingProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-1.5 text-sm", className)}
      aria-label={`هەڵسەنگاندن ${formatRating(rating)} لە 5`}
    >
      {showStars ? (
        <span className="flex items-center gap-0.5" aria-hidden>
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              className={cn(
                "size-4",
                i < Math.round(rating) ? "fill-brand text-brand" : "fill-muted text-muted",
              )}
            />
          ))}
        </span>
      ) : (
        <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden />
      )}
      <span className="font-bold text-foreground">{formatRating(rating)}</span>
      {reviewsCount !== undefined && (
        <span className="text-muted-foreground">({toKuDigits(reviewsCount)} هەڵسەنگاندن)</span>
      )}
    </div>
  );
}
