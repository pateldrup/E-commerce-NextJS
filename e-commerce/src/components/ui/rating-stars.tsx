import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  count,
  size = "sm",
  className,
}: {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const safeRating = Math.min(5, Math.max(0, rating));
  const iconSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  return (
    <div
      className={cn("inline-flex items-center gap-1.5", className)}
      aria-label={`Rated ${safeRating.toFixed(1)} out of 5`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((idx) => {
          const filled = safeRating >= idx - 0.25;
          return (
            <Star
              key={idx}
              className={cn(
                iconSize,
                filled
                  ? "fill-[#FFC633] text-[#FFC633]"
                  : "fill-transparent text-muted-foreground/35"
              )}
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-foreground">
        {safeRating.toFixed(1)}
        <span className="text-muted-foreground">/5</span>
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-muted-foreground">({count})</span>
      )}
    </div>
  );
}
