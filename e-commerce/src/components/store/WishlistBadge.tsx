"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { cn } from "@/lib/utils";

export function WishlistBadge() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useWishlistStore((s) => s.productIds.length);
  const isActive = pathname === "/wishlist";

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className={cn(
        "relative h-10 w-10 rounded-full",
        isActive ? "bg-accent text-primary" : "text-foreground hover:bg-secondary"
      )}
    >
      <Link href="/wishlist" aria-label="Wishlist">
        <Heart
          className={cn("h-4.5 w-4.5", hydrated && count > 0 && "fill-primary text-primary")}
          aria-hidden="true"
        />
        {hydrated && count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background">
            {count}
          </span>
        )}
      </Link>
    </Button>
  );
}
