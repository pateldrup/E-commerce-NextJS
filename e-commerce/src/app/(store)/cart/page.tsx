"use client";

import { ArrowRight, ShoppingBag, Trash2, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import {
  calculateOrderTotals,
  formatPrice,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const hydrated = useHydrated();

  const items = useCartStore((s) => s.items);
  const increaseQuantity = useCartStore((s) => s.increaseQuantity);
  const decreaseQuantity = useCartStore((s) => s.decreaseQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clearCart = useCartStore((s) => s.clearCart);

  if (!hydrated) {
    return (
      <Container className="space-y-6 py-10">
        <Skeleton className="h-14 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <Skeleton className="h-64 w-full rounded-[20px]" />
          <Skeleton className="h-80 w-full rounded-[20px]" />
        </div>
      </Container>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totals = calculateOrderTotals(subtotal);
  const freeShippingPct = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const amountRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  function handleProceedToCheckout() {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=/checkout");
    }
  }

  return (
    <Container className="space-y-8 py-10">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]}
        title="YOUR CART"
        className="[&_h1]:font-black [&_h1]:uppercase [&_h1]:sm:text-4xl"
        description={
          items.length > 0
            ? `${items.reduce((s, i) => s + i.quantity, 0)} item(s) ready for checkout`
            : "Review your selected items before checkout"
        }
        actions={
          items.length > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                clearCart();
                toast.success("Cart cleared");
              }}
              className="gap-1.5 rounded-full text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Cart</span>
            </Button>
          ) : undefined
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6 text-foreground" aria-hidden="true" />}
          title="Your cart is empty"
          description="Looks like you haven't added any products yet. Explore our catalog to find something you love."
          actionHref="/products"
          actionLabel="Continue Shopping"
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_410px] lg:items-start">
          {/* Left: Crisp Architectural Cart Card */}
          <ul className="divide-y divide-border border border-border bg-card px-4 sm:px-6">
            {items.map((item) => (
              <li
                key={`${item.productId}::${item.variant}`}
                className="flex gap-4 py-5 sm:gap-5 sm:py-6"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden border border-border bg-[#EAEAEA] dark:bg-secondary sm:h-28 sm:w-28"
                >
                  <Image
                    src={item.image || "/images/products/home.svg"}
                    alt={item.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="line-clamp-1 text-base font-bold text-foreground hover:underline sm:text-lg"
                      >
                        {item.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 pt-0.5">
                        <Badge variant="secondary" className="rounded-full text-[11px]">
                          {item.variant}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatPrice(item.price)} each
                        </span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        removeItem(item.productId, item.variant);
                        toast.success(`Removed "${item.name}"`);
                      }}
                      aria-label={`Remove ${item.name}`}
                      className="-mr-2 -mt-1 shrink-0 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-lg font-bold text-foreground sm:text-xl">
                      {formatPrice(item.price * item.quantity)}
                    </p>

                    <QuantityStepper
                      value={item.quantity}
                      max={item.stock}
                      onChange={(next) => {
                        if (next > item.quantity) {
                          increaseQuantity(item.productId, item.variant);
                        } else if (next < item.quantity) {
                          decreaseQuantity(item.productId, item.variant);
                        }
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* Right: Sticky Order Summary Card */}
          <div className="space-y-5 border border-border bg-card p-6 lg:sticky lg:top-24">
            <h2 className="text-xl font-bold text-foreground">Order Summary</h2>

            {/* Free Shipping Progress Bar */}
            <div className="space-y-2 rounded-xl bg-secondary/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                {amountRemaining === 0 ? (
                  <span className="font-semibold text-success">
                    You unlocked FREE shipping!
                  </span>
                ) : (
                  <span>
                    Add <strong className="text-primary">{formatPrice(amountRemaining)}</strong> more for FREE shipping
                  </span>
                )}
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-background">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    amountRemaining === 0 ? "bg-success" : "bg-primary"
                  }`}
                  style={{ width: `${freeShippingPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-3 text-sm sm:text-base">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-bold text-foreground">
                  {formatPrice(totals.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span className="font-bold text-foreground">
                  {totals.shippingFee === 0 ? (
                    <Badge variant="success">Free</Badge>
                  ) : (
                    formatPrice(totals.shippingFee)
                  )}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold text-foreground sm:text-xl">
                <span>Total</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                type="button"
                size="lg"
                onClick={handleProceedToCheckout}
                className="h-13 w-full gap-2 rounded-full bg-black text-sm font-semibold text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 sm:text-base"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                asChild
                variant="ghost"
                size="sm"
                className="w-full rounded-full"
              >
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
