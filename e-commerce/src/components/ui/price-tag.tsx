import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export function PriceTag({
  price,
  originalPrice,
  size = "md",
  className,
}: {
  price: number;
  originalPrice?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const hasDiscount = typeof originalPrice === "number" && originalPrice > price;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const sizeClass =
    size === "lg"
      ? "text-2xl sm:text-3xl"
      : size === "sm"
      ? "text-lg sm:text-xl"
      : "text-xl sm:text-2xl";

  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      <span className={cn("font-bold tracking-tight text-foreground", sizeClass)}>
        {formatPrice(price)}
      </span>
      {hasDiscount && (
        <>
          <span className="text-base font-bold text-muted-foreground/60 line-through">
            {formatPrice(originalPrice)}
          </span>
          {discountPct > 0 && (
            <Badge className="rounded-full border-transparent bg-[#ff3333]/10 px-3 py-1 text-xs font-semibold text-[#ff3333]">
              -{discountPct}%
            </Badge>
          )}
        </>
      )}
    </div>
  );
}
