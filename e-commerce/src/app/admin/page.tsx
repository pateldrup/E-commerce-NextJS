import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminRevenueChartLazy } from "@/components/admin/AdminRevenueChartLazy";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrderStatus } from "@/lib/order-status";
import { formatPrice } from "@/lib/pricing";
import {
  getAdminOverviewStats,
  getAdminRevenueStats,
} from "@/lib/services/stats.service";

function RevenueCardsSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full" />
        ))}
      </div>
      <Skeleton className="h-80 w-full" />
    </div>
  );
}

async function RevenueCardsSection() {
  await connection();
  const revenue = await getAdminRevenueStats();

  const cards = [
    { label: "Today (IST)", value: revenue.today, accent: "text-emerald-600 dark:text-emerald-400" },
    { label: "Yesterday (IST)", value: revenue.yesterday, accent: "text-foreground" },
    { label: "This Week", value: revenue.thisWeek, accent: "text-foreground" },
    { label: "Last Week", value: revenue.lastWeek, accent: "text-foreground" },
    { label: "This Month", value: revenue.thisMonth, accent: "text-foreground" },
    { label: "Total Ledger", value: revenue.total, accent: "text-primary" },
  ];

  return (
    <section aria-labelledby="revenue-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 id="revenue-heading" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Revenue Ledger (Delivered Sales &minus; Refunds)
        </h2>
        <Badge variant="outline">Asia/Kolkata</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-muted-foreground">{card.label}</p>
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className={`mt-2 text-xl font-bold tracking-tight ${card.accent}`}>
                {formatPrice(card.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Last 7 Days Net Revenue</CardTitle>
          <span className="text-xs text-muted-foreground">INR &bull; Daily Ledger</span>
        </CardHeader>
        <CardContent>
          <AdminRevenueChartLazy data={revenue.last7Days} />
        </CardContent>
      </Card>
    </section>
  );
}

async function OverviewStatsSection() {
  await connection();
  const overview = await getAdminOverviewStats();

  const statCards = [
    {
      label: "Total Orders",
      value: overview.orders.total,
      icon: ShoppingBag,
      iconBg: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "Pending Orders",
      value: overview.orders.pending,
      icon: Clock,
      iconBg: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
    {
      label: "In Progress",
      value: overview.orders.inProgress,
      icon: Truck,
      iconBg: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Delivered",
      value: overview.orders.delivered,
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Cancelled / Rejected",
      value: overview.orders.cancelledOrRejected,
      icon: XCircle,
      iconBg: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    },
    {
      label: "Return Requests",
      value: overview.orders.returnRequested,
      icon: RotateCcw,
      iconBg: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
    },
    {
      label: "Active Products",
      value: overview.counts.totalProducts,
      icon: Package,
      iconBg: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      label: "Customers",
      value: overview.counts.totalCustomers,
      icon: Users,
      iconBg: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stat Cards Grid */}
      <section aria-labelledby="orders-stats-heading" className="space-y-3">
        <h2
          id="orders-stats-heading"
          className="text-sm font-bold uppercase tracking-wider text-muted-foreground"
        >
          Orders &amp; Store Overview
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="flex items-center justify-between pt-5">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Revenue Cards + Chart in Suspense */}
      <Suspense fallback={<RevenueCardsSkeleton />}>
        <RevenueCardsSection />
      </Suspense>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Banknote className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>Recent Orders</span>
            </CardTitle>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View All &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {overview.recentOrders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                description="Orders will appear here as soon as customers complete checkout."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {overview.recentOrders.map((o) => (
                    <TableRow key={o.id}>
                      <TableCell className="font-mono text-xs font-semibold">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="text-primary hover:underline"
                        >
                          {o.orderNumber}
                        </Link>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {o.customerName}
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={o.status as OrderStatus} />
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatPrice(o.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
              <span>Low-Stock Alerts (&le; 5)</span>
            </CardTitle>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Manage Products &rarr;
            </Link>
          </CardHeader>
          <CardContent>
            {overview.lowStockProducts.length === 0 ? (
              <EmptyState
                title="Inventory healthy"
                description="All active products currently have more than 5 units in stock."
              />
            ) : (
              <ul className="divide-y divide-border text-sm">
                {overview.lowStockProducts.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="truncate font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs capitalize text-muted-foreground">
                        {p.category}
                      </p>
                    </div>
                    <Badge variant={p.stock === 0 ? "destructive" : "warning"}>
                      {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Overview
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Real-time order pipeline, Asia/Kolkata revenue ledger, and inventory alerts.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
            <RevenueCardsSkeleton />
          </div>
        }
      >
        <OverviewStatsSection />
      </Suspense>
    </div>
  );
}
