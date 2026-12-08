"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { cn } from "@/lib/utils";

export function WishlistToggle({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const hydrated = useHydrated();
  const wishlisted = useWishlistStore((s) => s.productIds.includes(productId));
  const toggle = useWishlistStore((s) => s.toggle);

  const active = hydrated && wishlisted;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(productId);
        toast.success(active ? "Removed from wishlist" : "Saved to wishlist");
      }}
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      className={cn(
        "inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border shadow-2xs transition active:scale-95",
        active
          ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/70 dark:text-rose-400"
          : "border-border bg-card/90 text-muted-foreground hover:border-rose-300 hover:text-rose-600",
        className
      )}
    >
      <Heart
        className={cn("h-4 w-4", active && "fill-current")}
        aria-hidden="true"
      />
    </button>
  );
}
