"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/stores/cart.store";

export function AddToCartButton({
  productId,
  name,
  price,
  image,
  variant,
  quantity,
  stock,
  className,
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
  className?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const outOfStock = stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem({
      productId,
      name,
      price,
      image,
      variant: variant || "Default",
      quantity,
      stock,
    });
    toast.success(`Added ${quantity} × "${name}" to cart`);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <Button
      type="button"
      size="lg"
      disabled={outOfStock}
      onClick={handleAdd}
      className={className ?? "flex-1 gap-2"}
    >
      {added ? (
        <>
          <Check className="h-4 w-4" aria-hidden="true" />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
        </>
      )}
    </Button>
  );
}
