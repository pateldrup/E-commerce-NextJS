"use client";

import { Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/lib/stores/cart.store";

export function BuyNowButton({
  productId,
  name,
  price,
  image,
  variant,
  quantity = 1,
  stock,
  size = "sm",
  showIcon = false,
  className,
}: {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity?: number;
  stock: number;
  size?: "sm" | "default" | "lg";
  showIcon?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { status } = useSession();
  const addItem = useCartStore((s) => s.addItem);
  const outOfStock = stock <= 0;

  function handleBuyNow(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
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

    if (status === "authenticated") {
      toast.success(`Proceeding to checkout with "${name}"`);
      router.push("/checkout");
    } else {
      toast.info("Sign in to complete your Cash on Delivery order");
      router.push("/login?callbackUrl=/checkout");
    }
  }

  return (
    <Button
      type="button"
      size={size}
      disabled={outOfStock}
      onClick={handleBuyNow}
      className={
        className ??
        "h-10 w-full gap-1.5 rounded-sm bg-primary text-xs font-semibold text-primary-foreground hover:brightness-105 sm:h-9"
      }
    >
      {showIcon && <Zap className="h-4 w-4" aria-hidden="true" />}
      <span>{outOfStock ? "Sold Out" : "Buy Now"}</span>
    </Button>
  );
}
