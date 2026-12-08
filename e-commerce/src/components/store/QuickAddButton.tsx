"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/stores/cart.store";

export function QuickAddButton({
  productId,
  name,
  price,
  image,
  variant,
  stock,
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  stock: number;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const outOfStock = stock <= 0;

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      productId,
      name,
      price,
      image,
      variant: variant || "Default",
      quantity: 1,
      stock,
    });
    toast.success(`Added "${name}" to cart`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={outOfStock}
      onClick={handleQuickAdd}
      className="h-10 w-full rounded-sm border-border bg-card text-xs font-medium text-foreground hover:border-foreground hover:bg-secondary sm:h-9"
    >
      {added ? (
        <span className="inline-flex items-center gap-1">
          <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          Added
        </span>
      ) : outOfStock ? (
        "Out of Stock"
      ) : (
        "Add to cart"
      )}
    </Button>
  );
}
