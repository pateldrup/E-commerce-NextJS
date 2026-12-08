"use server";

import { actionError, actionSuccess, type ActionResult } from "@/lib/action-result";
import { requireUserSession } from "@/lib/auth-helpers";
import {
  mergeCart,
  updateCart,
  type IncomingCartItem,
} from "@/lib/services/cart.service";
import type { CartItemDTO } from "@/types";

export async function syncCartAfterLogin(
  localItems: IncomingCartItem[]
): Promise<ActionResult<CartItemDTO[]>> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  try {
    const safeItems = Array.isArray(localItems) ? localItems : [];
    const merged = await mergeCart(authRes.user.id, safeItems);
    return actionSuccess("Cart synchronized.", merged);
  } catch {
    return actionError("Unable to synchronize cart.");
  }
}

export async function saveCartAction(
  items: IncomingCartItem[]
): Promise<ActionResult<CartItemDTO[]>> {
  const authRes = await requireUserSession();
  if (!authRes.ok) {
    return actionError(authRes.message);
  }

  try {
    const safeItems = Array.isArray(items) ? items : [];
    const saved = await updateCart(authRes.user.id, safeItems);
    return actionSuccess("Cart saved.", saved);
  } catch {
    return actionError("Unable to save cart.");
  }
}
