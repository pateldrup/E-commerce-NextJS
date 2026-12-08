import { ArrowRight, Check, MapPin, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ClearCartOnMount } from "@/components/orders/ClearCartOnMount";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/pricing";
import { getOrderByIdForActor } from "@/lib/services/order.service";

async function OrderSuccessContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUserPage(`/orders/${id}/success`);
  const order = await getOrderByIdForActor(id, { id: user.id, role: "USER" });

  if (!order) {
    notFound();
  }

  return (
    <Card className="mx-auto max-w-3xl overflow-hidden border-emerald-200 dark:border-emerald-900">
      <ClearCartOnMount />

      <div className="border-b border-border bg-gradient-to-br from-emerald-50/80 via-card to-indigo-50/40 px-6 py-8 text-center dark:from-emerald-950/30 dark:via-card dark:to-indigo-950/20">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success ring-8 ring-success/10 animate-[pulse_2.5s_ease-in-out_infinite]">
          <Check className="h-8 w-8 stroke-[2.5]" aria-hidden="true" />
        </div>
        <Badge variant="success" className="mb-2">
          Order Confirmed
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Order{" "}
          <span className="font-mono font-bold text-foreground">
            {order.orderNumber}
          </span>{" "}
          has been placed for Cash on Delivery.
        </p>
        <div className="mt-3 flex justify-center">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <CardContent className="space-y-6 pt-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Package className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Order Summary</span>
            </h2>
            <ul className="space-y-2.5 text-sm">
              {order.items.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                      <Image
                        src={item.image || "/images/products/home.svg"}
                        alt={item.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <span className="truncate">
                      {item.name} ({item.variant}) &times; {item.quantity}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <Separator />
            <div className="flex justify-between text-base font-bold text-foreground">
              <span>Total (COD)</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4">
            <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Delivery Address</span>
            </h2>
            <p className="text-sm font-semibold text-foreground">
              {order.shippingAddress.fullName}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.shippingAddress.addressLine}
            </p>
            <p className="text-sm text-muted-foreground">
              {order.shippingAddress.city}, {order.shippingAddress.state} &mdash;{" "}
              {order.shippingAddress.pincode}
            </p>
            <p className="pt-1 text-xs text-muted-foreground">
              Phone: {order.shippingAddress.phone}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild size="lg" className="gap-2">
            <Link href={`/orders/${order.id}`}>
              <span>View Order</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-3xl w-full" />}>
      <OrderSuccessContent params={params} />
    </Suspense>
  );
}
