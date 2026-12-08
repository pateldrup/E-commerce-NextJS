"use client";

import { Heart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/store/ProductCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { ProductDTO } from "@/types";

export function WishlistView({ products }: { products: ProductDTO[] }) {
  const hydrated = useHydrated();
  const productIds = useWishlistStore((s) => s.productIds);
  const remove = useWishlistStore((s) => s.remove);

  if (!hydrated) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-80 w-full" />
        ))}
      </div>
    );
  }

  const savedProducts = products.filter((p) => productIds.includes(p.id));

  if (savedProducts.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-6 w-6 text-rose-500" aria-hidden="true" />}
        title="Your wishlist is empty"
        description="Tap the heart icon on any product to save it here for quick access."
        actionHref="/products"
        actionLabel="Browse Products"
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {savedProducts.map((product) => (
        <div key={product.id} className="flex flex-col gap-2">
          <ProductCard product={product} />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              remove(product.id);
              toast.success(`Removed "${product.name}" from wishlist`);
            }}
            className="gap-1.5 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Remove from Wishlist</span>
          </Button>
        </div>
      ))}
    </div>
  );
}
