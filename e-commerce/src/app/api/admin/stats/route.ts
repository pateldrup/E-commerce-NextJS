import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: authRes.status });
  }

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to load admin statistics." }, { status: 500 });
  }
}
