"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Banknote, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { placeOrderAction } from "@/actions/order.actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useHydrated } from "@/hooks/use-hydrated";
import { calculateOrderTotals, formatPrice } from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart.store";
import { notifyActionResult } from "@/lib/toast-action";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout.schema";
import type { CartItemDTO } from "@/types";

export function CheckoutForm({
  defaultName,
  initialDbItems,
}: {
  defaultName: string;
  initialDbItems: CartItemDTO[];
}) {
  const hydrated = useHydrated();
  const localItems = useCartStore((s) => s.items);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const isSynced = useCartStore((s) => s.isSynced);
  const clearCart = useCartStore((s) => s.clearCart);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isValid },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const displayItems = hydrated
    ? localItems.length > 0
      ? localItems
      : initialDbItems
    : initialDbItems;

  const subtotal = displayItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totals = calculateOrderTotals(subtotal);

  async function onSubmit(values: CheckoutInput) {
    setServerError(null);
    const result = await placeOrderAction(values);

    // If placeOrderAction returns without redirecting, an error occurred.
    if (result && !result.success) {
      notifyActionResult(result);
      setServerError(result.message);
      if (result.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages[0] && field in values) {
            setError(field as keyof CheckoutInput, { message: messages[0] });
          }
        }
      }
      return;
    }

    clearCart();
  }

  if (hydrated && displayItems.length === 0 && !isSyncing) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Add items to your bag before checking out."
        actionHref="/products"
        actionLabel="Browse Products"
      />
    );
  }

  const steps = [
    { num: 1, label: "Shipping Address", done: isValid },
    { num: 2, label: "Review Order", done: displayItems.length > 0 },
    { num: 3, label: "Place COD Order", done: false },
  ];

  return (
    <div className="space-y-6">
      {/* Step-style progress indicator */}
      <ol className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-3">
        {steps.map((step) => (
          <li key={step.num} className="flex items-center gap-3">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step.done
                  ? "bg-success text-success-foreground"
                  : "bg-accent text-accent-foreground"
              }`}
            >
              {step.done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : step.num}
            </span>
            <span className="text-sm font-semibold text-foreground">{step.label}</span>
          </li>
        ))}
      </ol>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
              <span>Delivery Address</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              {serverError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-fullName">Full name</Label>
                  <Input
                    id="checkout-fullName"
                    type="text"
                    placeholder="Alex Sharma"
                    {...register("fullName")}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? "checkout-fullName-error" : undefined}
                  />
                  {errors.fullName && (
                    <p
                      id="checkout-fullName-error"
                      role="alert"
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName.message}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-phone">Mobile number</Label>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    placeholder="9876543210"
                    {...register("phone")}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "checkout-phone-error" : "checkout-phone-hint"
                    }
                  />
                  {errors.phone ? (
                    <p
                      id="checkout-phone-error"
                      role="alert"
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone.message}</span>
                    </p>
                  ) : (
                    <p id="checkout-phone-hint" className="text-[11px] text-muted-foreground">
                      10-digit Indian mobile number for delivery updates.
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-addressLine">Address line</Label>
                <Input
                  id="checkout-addressLine"
                  type="text"
                  placeholder="Flat / House No., Building, Street, Landmark"
                  {...register("addressLine")}
                  aria-invalid={Boolean(errors.addressLine)}
                  aria-describedby={
                    errors.addressLine ? "checkout-addressLine-error" : undefined
                  }
                />
                {errors.addressLine && (
                  <p
                    id="checkout-addressLine-error"
                    role="alert"
                    className="flex items-center gap-1 text-xs text-destructive"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{errors.addressLine.message}</span>
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-city">City</Label>
                  <Input
                    id="checkout-city"
                    type="text"
                    placeholder="Bengaluru"
                    {...register("city")}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? "checkout-city-error" : undefined}
                  />
                  {errors.city && (
                    <p
                      id="checkout-city-error"
                      role="alert"
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.city.message}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-state">State</Label>
                  <Input
                    id="checkout-state"
                    type="text"
                    placeholder="Karnataka"
                    {...register("state")}
                    aria-invalid={Boolean(errors.state)}
                    aria-describedby={errors.state ? "checkout-state-error" : undefined}
                  />
                  {errors.state && (
                    <p
                      id="checkout-state-error"
                      role="alert"
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.state.message}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-pincode">Pincode</Label>
                  <Input
                    id="checkout-pincode"
                    type="text"
                    placeholder="560001"
                    {...register("pincode")}
                    aria-invalid={Boolean(errors.pincode)}
                    aria-describedby={
                      errors.pincode ? "checkout-pincode-error" : "checkout-pincode-hint"
                    }
                  />
                  {errors.pincode ? (
                    <p
                      id="checkout-pincode-error"
                      role="alert"
                      className="flex items-center gap-1 text-xs text-destructive"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.pincode.message}</span>
                    </p>
                  ) : (
                    <p id="checkout-pincode-hint" className="text-[11px] text-muted-foreground">
                      6-digit postal code.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4">
                <Banknote className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Cash on Delivery (COD)
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Pay in cash or UPI directly to the courier when your package arrives.
                  </p>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || isSyncing || !isSynced || displayItems.length === 0}
                className="h-12 w-full gap-2 rounded-full"
              >
                {(isSubmitting || isSyncing || !isSynced) && (
                  <Spinner size="sm" label="Processing" className="text-primary-foreground" />
                )}
                <span>
                  {isSyncing || !isSynced
                    ? "Syncing your cart..."
                    : isSubmitting
                    ? "Placing Order..."
                    : "Place Order (Cash on Delivery)"}
                </span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Sticky Order Summary */}
        <Card className="lg:sticky lg:top-24">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Order Summary</CardTitle>
            <Badge variant="success" className="gap-1">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>COD</span>
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="divide-y divide-border">
              {displayItems.map((item) => (
                <li
                  key={`${item.productId}::${item.variant}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                      <Image
                        src={item.image || "/images/products/home.svg"}
                        alt={item.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.variant} &times; {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-semibold text-foreground">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping Fee</span>
                <span>
                  {totals.shippingFee === 0 ? (
                    <Badge variant="success">Free</Badge>
                  ) : (
                    formatPrice(totals.shippingFee)
                  )}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold text-foreground">
                <span>Total</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
