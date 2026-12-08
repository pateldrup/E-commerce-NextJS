"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useCartStore } from "@/lib/stores/cart.store";
import { cn } from "@/lib/utils";

export function CartBadge() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const totalCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0)
  );
  const isActive = pathname === "/cart";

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
      <Link href="/cart" aria-label="Shopping cart">
        <ShoppingBag className="h-4.5 w-4.5" aria-hidden="true" />
        {hydrated && totalCount > 0 && (
          <span
            key={totalCount}
            className="absolute -right-0.5 -top-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground ring-2 ring-background"
          >
            {totalCount}
          </span>
        )}
      </Link>
    </Button>
  );
}
