import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminOrdersSearchBar } from "@/components/admin/AdminOrdersSearchBar";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { connectToDatabase } from "@/lib/mongodb";
import { ORDER_STATUSES } from "@/lib/order-status";
import { formatPrice } from "@/lib/pricing";
import { getAdminOrders } from "@/lib/services/order.service";
import { cn } from "@/lib/utils";
import { Order } from "@/models/Order";

const ORDER_TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "REJECTED", label: "Rejected" },
  { key: "RETURN_REQUESTED", label: "Return Requested" },
  { key: "RETURNED", label: "Returned" },
  { key: "RETURN_REJECTED", label: "Return Rejected" },
];

interface AdminOrdersSearchParams {
  status?: string;
  search?: string;
  page?: string;
}

function buildAdminOrdersUrl(params: { status: string; search?: string; page?: number }) {
  const qs = new URLSearchParams();
  qs.set("status", params.status);
  if (params.search) qs.set("search", params.search);
  if (params.page && params.page > 1) qs.set("page", String(params.page));
  return `/admin/orders?${qs.toString()}`;
}

async function AdminOrdersContent({
  searchParams,
}: {
  searchParams: Promise<AdminOrdersSearchParams>;
}) {
  await connection();
  const params = await searchParams;
  // Opens on PENDING by default per Part G3
  const rawStatus = (params.status ?? "PENDING").toUpperCase();
  const activeStatus =
    rawStatus === "ALL" || (ORDER_STATUSES as readonly string[]).includes(rawStatus)
      ? rawStatus
      : "PENDING";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  await connectToDatabase();
  const [result, statusCounts] = await Promise.all([
    getAdminOrders({
      status: activeStatus,
      search: params.search,
      page,
      limit: 12,
    }),
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  let totalAll = 0;
  for (const row of statusCounts) {
    countMap.set(row._id, row.count);
    totalAll += row.count;
  }

  return (
    <div className="space-y-5">
      {/* Status Tabs with Counts */}
      <div className="flex flex-wrap gap-2">
        {ORDER_TABS.map((tab) => {
          const isActive = activeStatus === tab.key;
          const count = tab.key === "ALL" ? totalAll : countMap.get(tab.key) ?? 0;
          return (
            <Link
              key={tab.key}
              href={buildAdminOrdersUrl({ status: tab.key, search: params.search })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-2xs"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <span>{tab.label}</span>
              <Badge
                variant="secondary"
                className={cn(
                  "px-1.5 py-0 text-[10px]",
                  isActive && "bg-white/20 text-primary-foreground"
                )}
              >
                {count}
              </Badge>
            </Link>
          );
        })}
      </div>

      <AdminOrdersSearchBar activeStatus={activeStatus} />

      {result.items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6 text-primary" aria-hidden="true" />}
          title="No orders found"
          description="No orders match the selected status tab or search filter."
          actionHref="/admin/orders?status=ALL"
          actionLabel="View All Orders"
        />
      ) : (
        <>
          <Card className="overflow-hidden">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-card">
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.items.map((o) => {
                  const itemCount = o.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <TableRow key={o.id} className="even:bg-muted/25">
                      <TableCell className="font-mono text-xs font-semibold">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="text-primary hover:underline"
                        >
                          {o.orderNumber}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-foreground">
                          {o.userName ?? "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">{o.userEmail}</p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell>{itemCount}</TableCell>
                      <TableCell className="font-semibold">
                        {formatPrice(o.total)}
                      </TableCell>
                      <TableCell>
                        <OrderStatusBadge status={o.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                          <Link href={`/admin/orders/${o.id}`}>Manage</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>

          {result.totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                {result.page > 1 && (
                  <PaginationItem>
                    <PaginationPrevious
                      href={buildAdminOrdersUrl({
                        status: activeStatus,
                        search: params.search,
                        page: result.page - 1,
                      })}
                    />
                  </PaginationItem>
                )}
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                  <PaginationItem key={p}>
                    <PaginationLink
                      href={buildAdminOrdersUrl({
                        status: activeStatus,
                        search: params.search,
                        page: p,
                      })}
                      isActive={p === result.page}
                    >
                      {p}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                {result.page < result.totalPages && (
                  <PaginationItem>
                    <PaginationNext
                      href={buildAdminOrdersUrl({
                        status: activeStatus,
                        search: params.search,
                        page: result.page + 1,
                      })}
                    />
                  </PaginationItem>
                )}
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}

export default function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<AdminOrdersSearchParams>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Orders Management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review pending orders, inspect timelines, and advance valid status transitions.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <AdminOrdersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
