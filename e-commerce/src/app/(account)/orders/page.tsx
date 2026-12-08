import { ArrowRight, Package } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";
import { formatPrice } from "@/lib/pricing";
import { getUserOrders, type UserOrderFilter } from "@/lib/services/order.service";
import { cn } from "@/lib/utils";

const FILTER_TABS: { key: UserOrderFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

async function OrdersListContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [user, params] = await Promise.all([requireUserPage("/orders"), searchParams]);
  const rawFilter = (params.status ?? "all").toLowerCase();
  const activeFilter: UserOrderFilter = FILTER_TABS.some((t) => t.key === rawFilter)
    ? (rawFilter as UserOrderFilter)
    : "all";

  const orders = await getUserOrders(user.id, activeFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Order status filters">
        {FILTER_TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/orders" : `/orders?status=${tab.key}`}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm font-medium transition",
              activeFilter === tab.key
                ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6 text-primary" aria-hidden="true" />}
          title="No orders found"
          description={
            activeFilter === "all"
              ? "You haven't placed any orders yet."
              : "No orders match the selected filter."
          }
          actionHref="/products"
          actionLabel="Start Shopping"
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
            const previewItems = order.items.slice(0, 3);
            const extraCount = order.items.length - previewItems.length;

            return (
              <Link key={order.id} href={`/orders/${order.id}`} className="group block">
                <Card className="transition-all duration-200 group-hover:border-primary/50 group-hover:shadow-[var(--shadow-elevated)]">
                  <CardContent className="flex flex-col justify-between gap-4 pt-5 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      {/* Item thumbnails stack */}
                      <div className="flex -space-x-2.5">
                        {previewItems.map((it, idx) => (
                          <div
                            key={`${it.productId}-${idx}`}
                            className="relative h-12 w-12 overflow-hidden rounded-xl border-2 border-card bg-muted shadow-2xs"
                          >
                            <Image
                              src={it.image || "/images/products/home.svg"}
                              alt={it.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                        ))}
                        {extraCount > 0 && (
                          <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-card bg-secondary text-xs font-bold text-foreground">
                            +{extraCount}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-foreground">
                            {order.orderNumber}
                          </span>
                          <OrderStatusBadge status={order.status} />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Placed{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}{" "}
                          &bull; {itemCount} {itemCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className="text-lg font-bold text-foreground">
                        {formatPrice(order.total)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
                        <span>View</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "My Orders" }]}
        title="My Orders"
        description="Track shipments, view timelines, cancel pending orders, or request returns."
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <OrdersListContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
