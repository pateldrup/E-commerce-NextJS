"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  actionError,
  actionSuccess,
  zodErrorsToFieldErrors,
  type ActionResult,
} from "@/lib/action-result";
import { requireAdminSession, requireUserSession } from "@/lib/auth-helpers";
import type { OrderStatus } from "@/lib/order-status";
import { changeOrderStatus, placeOrder } from "@/lib/services/order.service";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout.schema";
import { orderActionSchema } from "@/lib/validations/order-action.schema";

function revalidateOrderPaths(orderId?: string) {
  revalidateTag("products", "max");
  revalidatePath("/orders");
  if (orderId) {
    revalidatePath(`/orders/${orderId}`);
    revalidatePath(`/admin/orders/${orderId}`);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/products");
}

export async function placeOrderAction(
  input: CheckoutInput
): Promise<ActionResult<{ orderId: string }>> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return actionError(
      "Please check your shipping details.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  let createdOrderId: string | null = null;
  try {
    const result = await placeOrder(authRes.user.id, parsed.data);
    if (!result.ok) {
      return actionError(result.message);
    }
    createdOrderId = result.order.id;
  } catch {
    return actionError("Unable to place order right now. Please try again.");
  }

  revalidateOrderPaths(createdOrderId);
  redirect(`/orders/${createdOrderId}/success`);
}

export async function cancelOrderAction(
  orderId: string,
  reason: string
): Promise<ActionResult> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = orderActionSchema.safeParse({
    orderId,
    toStatus: "CANCELLED",
    reason,
  });
  if (!parsed.success) {
    return actionError(
      parsed.error.issues[0]?.message ?? "Please provide a valid cancellation reason.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const res = await changeOrderStatus(
      parsed.data.orderId,
      "CANCELLED",
      { id: authRes.user.id, role: "USER" },
      parsed.data.reason
    );
    if (!res.ok) {
      return actionError(res.message);
    }
  } catch {
    return actionError("Unable to cancel order right now.");
  }

  revalidateOrderPaths(orderId);
  return actionSuccess("Order cancelled and stock restored.");
}

export async function requestReturnAction(
  orderId: string,
  reason: string
): Promise<ActionResult> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = orderActionSchema.safeParse({
    orderId,
    toStatus: "RETURN_REQUESTED",
    reason,
  });
  if (!parsed.success) {
    return actionError(
      parsed.error.issues[0]?.message ?? "Please provide a return reason.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const res = await changeOrderStatus(
      parsed.data.orderId,
      "RETURN_REQUESTED",
      { id: authRes.user.id, role: "USER" },
      parsed.data.reason
    );
    if (!res.ok) {
      return actionError(res.message);
    }
  } catch {
    return actionError("Unable to submit return request right now.");
  }

  revalidateOrderPaths(orderId);
  return actionSuccess("Return request submitted.");
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  toStatus: OrderStatus,
  reason?: string
): Promise<ActionResult> {
  const authRes = await requireAdminSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  const parsed = orderActionSchema.safeParse({ orderId, toStatus, reason });
  if (!parsed.success) {
    return actionError(
      parsed.error.issues[0]?.message ?? "Invalid status update payload.",
      zodErrorsToFieldErrors(parsed.error)
    );
  }

  try {
    const res = await changeOrderStatus(
      parsed.data.orderId,
      parsed.data.toStatus,
      { id: authRes.user.id, role: "ADMIN" },
      parsed.data.reason
    );
    if (!res.ok) {
      return actionError(res.message);
    }
  } catch {
    return actionError("Unable to update order status.");
  }

  revalidateOrderPaths(orderId);
  return actionSuccess(`Order status updated to ${toStatus}.`);
}
