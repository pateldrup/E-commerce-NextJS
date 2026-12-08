import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  canTransition,
  transitionRequiresReason,
  type ActorRole,
  type OrderStatus,
} from "@/lib/order-status";
import { calculateOrderTotals } from "@/lib/pricing";
import type { CheckoutInput } from "@/lib/validations/checkout.schema";
import { Cart } from "@/models/Cart";
import { Order, type IOrderItem } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import type { OrderDTO, PaginatedResult } from "@/types";

interface PopulatedUser {
  _id: unknown;
  name?: string;
  email?: string;
}

function serializeOrder(doc: Record<string, unknown> & { _id: unknown }): OrderDTO {
  const userField = doc.user;
  const populatedUser =
    typeof userField === "object" && userField !== null && "_id" in userField
      ? (userField as PopulatedUser)
      : null;

  const items = Array.isArray(doc.items)
    ? doc.items.map((item) => {
        const it = item as Record<string, unknown>;
        return {
          productId: String(it.product),
          name: String(it.name ?? ""),
          image: String(it.image ?? "/images/products/home.svg"),
          price: Number(it.price ?? 0),
          variant: String(it.variant ?? "Default"),
          quantity: Number(it.quantity ?? 1),
        };
      })
    : [];

  const addr = (doc.shippingAddress ?? {}) as Record<string, unknown>;
  const history = Array.isArray(doc.statusHistory)
    ? doc.statusHistory.map((h) => {
        const entry = h as Record<string, unknown>;
        return {
          status: entry.status as OrderStatus,
          changedBy: String(entry.changedBy),
          role: entry.role as ActorRole,
          note: entry.note ? String(entry.note) : undefined,
          changedAt: entry.changedAt
            ? new Date(entry.changedAt as string | Date).toISOString()
            : new Date().toISOString(),
        };
      })
    : [];

  return {
    id: String(doc._id),
    orderNumber: String(doc.orderNumber),
    userId: populatedUser ? String(populatedUser._id) : String(doc.user),
    userName: populatedUser?.name,
    userEmail: populatedUser?.email,
    items,
    shippingAddress: {
      fullName: String(addr.fullName ?? ""),
      phone: String(addr.phone ?? ""),
      addressLine: String(addr.addressLine ?? ""),
      city: String(addr.city ?? ""),
      state: String(addr.state ?? ""),
      pincode: String(addr.pincode ?? ""),
    },
    subtotal: Number(doc.subtotal ?? 0),
    shippingFee: Number(doc.shippingFee ?? 0),
    total: Number(doc.total ?? 0),
    paymentMethod: "COD",
    status: doc.status as OrderStatus,
    statusHistory: history,
    deliveredAt: doc.deliveredAt
      ? new Date(doc.deliveredAt as string | Date).toISOString()
      : undefined,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt as string | Date).toISOString()
      : new Date().toISOString(),
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt as string | Date).toISOString()
      : new Date().toISOString(),
  };
}

export type PlaceOrderResult =
  | { ok: true; order: OrderDTO }
  | { ok: false; status: 400 | 409; message: string };

/**
 * Places a Cash-on-Delivery order strictly from the user's DB cart and current DB prices.
 * Atomically decrements product stock and rolls back if any item becomes out of stock.
 */
export async function placeOrder(
  userId: string,
  address: CheckoutInput
): Promise<PlaceOrderResult> {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { ok: false, status: 400, message: "Invalid user account." };
  }
  await connectToDatabase();

  const cart = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) }).lean();
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return { ok: false, status: 400, message: "Your cart is empty." };
  }

  // Group quantities by productId to validate aggregate stock per product across variants
  const qtyByProduct = new Map<string, number>();
  for (const item of cart.items) {
    const pid = String(item.product);
    qtyByProduct.set(pid, (qtyByProduct.get(pid) ?? 0) + item.quantity);
  }

  const productIds = Array.from(qtyByProduct.keys()).map((id) => new mongoose.Types.ObjectId(id));
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map<string, (typeof products)[number]>();
  for (const p of products) {
    productMap.set(String(p._id), p);
  }

  const orderItems: IOrderItem[] = [];
  let subtotal = 0;

  for (const cartItem of cart.items) {
    const pid = String(cartItem.product);
    const product = productMap.get(pid);
    if (!product || !product.isActive) {
      return {
        ok: false,
        status: 409,
        message: "One or more items in your cart are no longer available.",
      };
    }

    const totalRequestedForProduct = qtyByProduct.get(pid) ?? cartItem.quantity;
    if (product.stock < totalRequestedForProduct) {
      return {
        ok: false,
        status: 409,
        message:
          product.stock <= 0
            ? `"${product.name}" is out of stock.`
            : `Only ${product.stock} unit(s) left for "${product.name}".`,
      };
    }

    const image =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images[0]
        : "/images/products/home.svg";

    orderItems.push({
      product: new mongoose.Types.ObjectId(pid),
      name: product.name,
      image,
      price: product.price,
      variant: cartItem.variant || "Default",
      quantity: cartItem.quantity,
    });
    subtotal += product.price * cartItem.quantity;
  }

  // Conditionally decrement stock per product; roll back if any concurrent update beat us.
  const decremented: { productId: string; quantity: number }[] = [];
  for (const [pid, qty] of qtyByProduct.entries()) {
    const updated = await Product.findOneAndUpdate(
      { _id: new mongoose.Types.ObjectId(pid), isActive: true, stock: { $gte: qty } },
      { $inc: { stock: -qty } },
      { returnDocument: "after" }
    );

    if (!updated) {
      // Restore previously decremented stock
      await Promise.all(
        decremented.map((d) =>
          Product.findByIdAndUpdate(d.productId, { $inc: { stock: d.quantity } })
        )
      );
      const prodName = productMap.get(pid)?.name ?? "Product";
      return {
        ok: false,
        status: 409,
        message: `"${prodName}" does not have enough stock remaining.`,
      };
    }
    decremented.push({ productId: pid, quantity: qty });
  }

  const totals = calculateOrderTotals(subtotal);

  const createdOrder = await Order.create({
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress: address,
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    total: totals.total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  // Clear DB cart after order is persisted
  await Cart.findOneAndUpdate(
    { user: new mongoose.Types.ObjectId(userId) },
    { $set: { items: [] } }
  );

  return {
    ok: true,
    order: serializeOrder(createdOrder.toObject() as unknown as Record<string, unknown> & { _id: unknown }),
  };
}

export type ChangeStatusResult =
  | { ok: true; order: OrderDTO }
  | { ok: false; status: 400 | 403 | 404 | 409; message: string };

const STOCK_RESTORE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

/**
 * Transitions an order status using the single shared state machine (`lib/order-status.ts`),
 * guards against race conditions via conditional `findOneAndUpdate`, restores stock on
 * cancel/reject/return, and appends RevenueEntry ledger rows on DELIVERED / RETURNED.
 */
export async function changeOrderStatus(
  orderId: string,
  toStatus: OrderStatus,
  actor: { id: string; role: ActorRole },
  reason?: string
): Promise<ChangeStatusResult> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { ok: false, status: 404, message: "Order not found." };
  }
  await connectToDatabase();

  const existing = await Order.findById(orderId).lean();
  if (!existing) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  if (actor.role === "USER" && String(existing.user) !== actor.id) {
    return { ok: false, status: 404, message: "Order not found." };
  }

  const currentStatus = existing.status as OrderStatus;
  if (
    !canTransition(currentStatus, toStatus, actor.role, {
      deliveredAt: existing.deliveredAt,
    })
  ) {
    return {
      ok: false,
      status: 409,
      message: `Cannot transition order from ${currentStatus} to ${toStatus}.`,
    };
  }

  const trimmedReason = (reason ?? "").trim();
  if (transitionRequiresReason(toStatus) && trimmedReason.length < 3) {
    return {
      ok: false,
      status: 400,
      message: "Please provide a reason (at least 3 characters).",
    };
  }

  const now = new Date();
  const setFields: Record<string, unknown> = { status: toStatus };
  if (toStatus === "DELIVERED") {
    setFields.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: existing._id, status: currentStatus },
    {
      $set: setFields,
      $push: {
        statusHistory: {
          status: toStatus,
          changedBy: new mongoose.Types.ObjectId(actor.id),
          role: actor.role,
          note: trimmedReason || undefined,
          changedAt: now,
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    return {
      ok: false,
      status: 409,
      message: "Order status changed concurrently. Please refresh and try again.",
    };
  }

  if (STOCK_RESTORE_STATUSES.has(toStatus)) {
    await Promise.all(
      existing.items.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
      )
    );
  }

  if (toStatus === "DELIVERED") {
    await RevenueEntry.create({
      order: existing._id,
      type: "SALE",
      amount: Math.abs(existing.total),
    });
  } else if (toStatus === "RETURNED") {
    await RevenueEntry.create({
      order: existing._id,
      type: "REFUND",
      amount: -Math.abs(existing.total),
    });
  }

  return {
    ok: true,
    order: serializeOrder(updated as unknown as Record<string, unknown> & { _id: unknown }),
  };
}

export type UserOrderFilter = "all" | "active" | "delivered" | "cancelled" | "returns";

export async function getUserOrders(
  userId: string,
  filter: UserOrderFilter = "all"
): Promise<OrderDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const query: Record<string, unknown> = { user: new mongoose.Types.ObjectId(userId) };
  if (filter === "active") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filter === "delivered") {
    query.status = "DELIVERED";
  } else if (filter === "cancelled") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filter === "returns") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const docs = await Order.find(query).sort({ createdAt: -1 }).lean();
  return docs.map((d) => serializeOrder(d as unknown as Record<string, unknown> & { _id: unknown }));
}

export async function getOrderByIdForActor(
  orderId: string,
  actor: { id: string; role: ActorRole }
): Promise<OrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const query: Record<string, unknown> = { _id: new mongoose.Types.ObjectId(orderId) };
  if (actor.role !== "ADMIN") {
    query.user = new mongoose.Types.ObjectId(actor.id);
  }

  const doc = await Order.findOne(query).populate("user", "name email").lean();
  if (!doc) return null;
  return serializeOrder(doc as unknown as Record<string, unknown> & { _id: unknown });
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<PaginatedResult<OrderDTO>> {
  await connectToDatabase();
  const { status, search, page = 1, limit = 15 } = params;

  const query: Record<string, unknown> = {};
  if (status && status !== "ALL") {
    query.status = status;
  }

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    // Find users matching email so admin can search by customer email or order number
    const { User } = await import("@/models/User");
    const matchingUsers = await User.find({ email: regex }).select("_id").lean();
    const userIds = matchingUsers.map((u) => u._id);
    query.$or = [
      { orderNumber: regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const safeLimit = Math.min(Math.max(1, limit), 50);
  const safePage = Math.max(1, page);
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    items: docs.map((d) => serializeOrder(d as unknown as Record<string, unknown> & { _id: unknown })),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}
