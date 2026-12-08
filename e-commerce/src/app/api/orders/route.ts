import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { zodErrorsToFieldErrors } from "@/lib/action-result";
import { requireUserSession } from "@/lib/auth-helpers";
import {
  getAdminOrders,
  getUserOrders,
  placeOrder,
} from "@/lib/services/order.service";
import { checkoutSchema } from "@/lib/validations/checkout.schema";

export async function GET(request: NextRequest) {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: 401 });
  }

  try {
    if (authRes.user.role === "ADMIN") {
      const { searchParams } = request.nextUrl;
      const result = await getAdminOrders({
        status: searchParams.get("status") ?? "ALL",
        search: searchParams.get("search") ?? undefined,
        page: Number(searchParams.get("page") ?? "1") || 1,
        limit: Number(searchParams.get("limit") ?? "20") || 20,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(authRes.user.id);
    return NextResponse.json({ items: orders }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request body." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        fieldErrors: zodErrorsToFieldErrors(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const result = await placeOrder(authRes.user.id, parsed.data);
    if (!result.ok) {
      return NextResponse.json({ error: result.message }, { status: result.status });
    }
    revalidateTag("products", "max");
    revalidatePath("/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    return NextResponse.json(result.order, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
