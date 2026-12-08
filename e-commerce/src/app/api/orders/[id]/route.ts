import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { zodErrorsToFieldErrors } from "@/lib/action-result";
import { requireUserSession } from "@/lib/auth-helpers";
import {
  changeOrderStatus,
  getOrderByIdForActor,
} from "@/lib/services/order.service";
import { orderActionSchema } from "@/lib/validations/order-action.schema";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return NextResponse.json({ error: authRes.message }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const order = await getOrderByIdForActor(id, {
      id: authRes.user.id,
      role: authRes.user.role,
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json(order, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order." }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 });
  }

  const { id } = await context.params;
  const parsed = orderActionSchema.safeParse({
    ...body,
    orderId: id,
  });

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
    const res = await changeOrderStatus(
      id,
      parsed.data.toStatus,
      { id: authRes.user.id, role: authRes.user.role },
      parsed.data.reason
    );
    if (!res.ok) {
      return NextResponse.json({ error: res.message }, { status: res.status });
    }

    revalidateTag("products", "max");
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);

    return NextResponse.json(res.order, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to update order status." }, { status: 500 });
  }
}
