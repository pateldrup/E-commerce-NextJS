import { getLast7DaysWindow, getRevenueDateRanges } from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";

async function sumRevenueInRange(start: Date, end: Date, inclusiveEnd = false): Promise<number> {
  const dateFilter = inclusiveEnd
    ? { $gte: start, $lte: end }
    : { $gte: start, $lt: end };

  const rows = await RevenueEntry.aggregate<{ total: number }>([
    { $match: { createdAt: dateFilter } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return rows[0]?.total ?? 0;
}

async function sumAllRevenue(): Promise<number> {
  const rows = await RevenueEntry.aggregate<{ total: number }>([
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return rows[0]?.total ?? 0;
}

export interface DailyRevenuePoint {
  dateKey: string;
  label: string;
  amount: number;
}

export async function getAdminRevenueStats() {
  await connectToDatabase();
  const ranges = getRevenueDateRanges();
  const window7d = getLast7DaysWindow();

  const [today, yesterday, thisWeek, lastWeek, thisMonth, total, dailyRows] =
    await Promise.all([
      sumRevenueInRange(ranges.today.start, ranges.today.end, true),
      sumRevenueInRange(ranges.yesterday.start, ranges.yesterday.end, false),
      sumRevenueInRange(ranges.thisWeek.start, ranges.thisWeek.end, true),
      sumRevenueInRange(ranges.lastWeek.start, ranges.lastWeek.end, false),
      sumRevenueInRange(ranges.thisMonth.start, ranges.thisMonth.end, true),
      sumAllRevenue(),
      RevenueEntry.aggregate<{ _id: string; total: number }>([
        { $match: { createdAt: { $gte: window7d.start, $lte: window7d.end } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            total: { $sum: "$amount" },
          },
        },
      ]),
    ]);

  const dailyMap = new Map<string, number>();
  for (const row of dailyRows) {
    dailyMap.set(row._id, row.total);
  }

  const last7Days: DailyRevenuePoint[] = window7d.days.map((d) => ({
    dateKey: d.dateKey,
    label: d.label,
    amount: dailyMap.get(d.dateKey) ?? 0,
  }));

  return {
    today,
    yesterday,
    thisWeek,
    lastWeek,
    thisMonth,
    total,
    last7Days,
  };
}

export async function getAdminOverviewStats() {
  await connectToDatabase();

  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrRejectedOrders,
    returnRequestedOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments({}),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(10)
      .select("name stock category price")
      .lean(),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(10)
      .select("orderNumber total status createdAt user")
      .lean(),
  ]);

  return {
    orders: {
      total: totalOrders,
      pending: pendingOrders,
      inProgress: inProgressOrders,
      delivered: deliveredOrders,
      cancelledOrRejected: cancelledOrRejectedOrders,
      returnRequested: returnRequestedOrders,
    },
    counts: {
      totalProducts,
      totalCustomers,
    },
    lowStockProducts: lowStockProducts.map((p) => ({
      id: String(p._id),
      name: p.name,
      stock: p.stock,
      category: p.category,
      price: p.price,
    })),
    recentOrders: recentOrders.map((o) => {
      const userObj =
        typeof o.user === "object" && o.user !== null && "name" in o.user
          ? (o.user as { name?: string; email?: string })
          : null;
      return {
        id: String(o._id),
        orderNumber: o.orderNumber,
        total: o.total,
        status: o.status,
        createdAt: new Date(o.createdAt).toISOString(),
        customerName: userObj?.name ?? "Customer",
        customerEmail: userObj?.email ?? "",
      };
    }),
  };
}

export async function getAdminDashboardStats() {
  const [overview, revenue] = await Promise.all([
    getAdminOverviewStats(),
    getAdminRevenueStats(),
  ]);

  return {
    ...overview,
    revenue,
  };
}
