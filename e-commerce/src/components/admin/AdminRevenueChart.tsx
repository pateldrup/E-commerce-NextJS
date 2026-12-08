"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatPrice } from "@/lib/pricing";

export interface RevenueChartPoint {
  dateKey: string;
  label: string;
  amount: number;
}

export function AdminRevenueChart({ data }: { data: RevenueChartPoint[] }) {
  const hydrated = useHydrated();

  if (!hydrated) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
        No revenue entries recorded in the last 7 days.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12 }}
            className="fill-muted-foreground"
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            className="fill-muted-foreground"
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${Number(v).toLocaleString("en-IN")}`}
            width={72}
          />
          <Tooltip
            formatter={(value) => [formatPrice(Number(value ?? 0)), "Net Revenue"]}
            contentStyle={{
              borderRadius: "0.75rem",
              borderColor: "var(--border)",
              backgroundColor: "var(--popover)",
              color: "var(--popover-foreground)",
              fontSize: "12px",
            }}
          />
          <Bar
            dataKey="amount"
            fill="var(--primary)"
            radius={[6, 6, 0, 0]}
            maxBarSize={42}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
