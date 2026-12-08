"use client";

import dynamic from "next/dynamic";
import type { RevenueChartPoint } from "@/components/admin/AdminRevenueChart";
import { Skeleton } from "@/components/ui/skeleton";

const DynamicRevenueChart = dynamic(
  () => import("@/components/admin/AdminRevenueChart").then((m) => m.AdminRevenueChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full" />,
  }
);

export function AdminRevenueChartLazy({ data }: { data: RevenueChartPoint[] }) {
  return <DynamicRevenueChart data={data} />;
}
