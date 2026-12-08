import {
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  Receipt,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/order-status";
import { formatPrice } from "@/lib/pricing";
import { getOrderByIdForActor } from "@/lib/services/order.service";

function getTimelineMeta(status: OrderStatus) {
  switch (status) {
    case "PENDING":
      return {
        icon: Clock,
        ringClass: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
      };
    case "CONFIRMED":
      return {
        icon: CheckCircle2,
        ringClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
      };
    case "SHIPPED":
      return {
        icon: Truck,
        ringClass: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
      };
    case "DELIVERED":
      return {
        icon: PackageCheck,
        ringClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
      };
    case "CANCELLED":
    case "REJECTED":
    case "RETURN_REJECTED":
      return {
        icon: XCircle,
        ringClass: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
      };
    case "RETURN_REQUESTED":
    case "RETURNED":
      return {
        icon: RotateCcw,
        ringClass: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
      };
  }
}

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUserPage(`/orders/${id}`);
  const order = await getOrderByIdForActor(id, { id: user.id, role: "USER" });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "My Orders", href: "/orders" },
          { label: order.orderNumber },
        ]}
        title={order.orderNumber}
        description={`Placed on ${new Date(order.createdAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })}`}
        actions={<OrderStatusBadge status={order.status} />}
      />

      <OrderActionsClient
        orderId={order.id}
        status={order.status}
        deliveredAt={order.deliveredAt}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-6">
          {/* Items Card */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                        <Image
                          src={item.image || "/images/products/home.svg"}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productId}`}
                          className="line-clamp-1 text-sm font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          Variant: {item.variant} &bull; Qty: {item.quantity} &times;{" "}
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-bold text-foreground">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Vertical Status Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Order Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="relative space-y-6 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
                {order.statusHistory.map((entry, idx) => {
                  const meta = getTimelineMeta(entry.status);
                  const Icon = meta.icon;
                  return (
                    <li key={idx} className="relative flex gap-4 pl-1">
                      <span
                        className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card ${meta.ringClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {ORDER_STATUS_LABELS[entry.status] ?? entry.status}
                          </span>
                          <Badge variant="secondary" className="text-[10px] uppercase">
                            {entry.role}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(entry.changedAt).toLocaleString("en-IN", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </span>
                        </div>
                        {entry.note && (
                          <p className="mt-1 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </CardContent>
          </Card>
        </div>

        {/* Right Sidebar: Address & Price Breakdown */}
        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Shipping Address</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-semibold text-foreground">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-muted-foreground">{order.shippingAddress.addressLine}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.state} &mdash;{" "}
                {order.shippingAddress.pincode}
              </p>
              <p className="pt-1 text-xs text-muted-foreground">
                Phone: {order.shippingAddress.phone}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Receipt className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Price Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment</span>
                <Badge variant="secondary">Cash on Delivery</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>
                  {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold text-foreground">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default function OrderDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}
