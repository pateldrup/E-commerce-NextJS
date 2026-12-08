"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/store/AddToCartButton";
import { BuyNowButton } from "@/components/store/BuyNowButton";
import { VariantSelector } from "@/components/store/VariantSelector";
import { WishlistToggle } from "@/components/store/WishlistToggle";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatPrice } from "@/lib/pricing";
import type { ProductDTO } from "@/types";

export function ProductDetailActions({ product }: { product: ProductDTO }) {
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants[0] ?? "Default"
  );
  const [quantity, setQuantity] = useState(1);

  const image = product.images[0] || "/images/products/home.svg";

  return (
    <>
      <div className="space-y-5">
        <VariantSelector
          variants={product.variants}
          selected={selectedVariant}
          onSelect={setSelectedVariant}
        />

        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper
            value={quantity}
            max={product.stock}
            onChange={setQuantity}
            disabled={product.stock <= 0}
            className="h-12 px-1"
          />
          <AddToCartButton
            productId={product.id}
            name={product.name}
            price={product.price}
            image={image}
            variant={selectedVariant}
            quantity={quantity}
            stock={product.stock}
            className="h-12 flex-1 gap-2 rounded-sm border border-border bg-secondary text-sm font-semibold text-foreground hover:bg-accent"
          />
          <WishlistToggle productId={product.id} className="h-12 w-12" />
        </div>

        <BuyNowButton
          productId={product.id}
          name={product.name}
          price={product.price}
          image={image}
          variant={selectedVariant}
          quantity={quantity}
          stock={product.stock}
          size="lg"
          showIcon
          className="h-12 w-full gap-2 rounded-sm bg-primary text-sm font-semibold text-primary-foreground hover:brightness-105"
        />
      </div>

      {/* Mobile sticky bottom Add to Cart + Buy Now bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2.5 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="shrink-0">
          <p className="text-[11px] text-muted-foreground">{selectedVariant}</p>
          <p className="text-sm font-bold text-foreground">{formatPrice(product.price)}</p>
        </div>
        <AddToCartButton
          productId={product.id}
          name={product.name}
          price={product.price}
          image={image}
          variant={selectedVariant}
          quantity={quantity}
          stock={product.stock}
          className="h-11 flex-1 gap-1.5 rounded-sm border border-border bg-secondary text-xs font-semibold text-foreground"
        />
        <BuyNowButton
          productId={product.id}
          name={product.name}
          price={product.price}
          image={image}
          variant={selectedVariant}
          quantity={quantity}
          stock={product.stock}
          className="h-11 flex-1 rounded-sm bg-primary text-xs font-semibold text-primary-foreground"
        />
      </div>
    </>
  );
}
