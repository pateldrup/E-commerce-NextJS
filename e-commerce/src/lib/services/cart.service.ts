import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";

export interface IncomingCartItem {
  productId: string;
  variant: string;
  quantity: number;
}

interface ProductLean {
  _id: unknown;
  name: string;
  price: number;
  stock: number;
  images?: string[];
  isActive: boolean;
}

function makeKey(productId: string, variant: string): string {
  return `${productId}::${variant || "Default"}`;
}

async function normalizeAndPersistCart(
  userId: string,
  combinedMap: Map<string, { productId: string; variant: string; quantity: number }>
): Promise<CartItemDTO[]> {
  const productIds = Array.from(
    new Set(
      Array.from(combinedMap.values())
        .map((i) => i.productId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );

  const products =
    productIds.length > 0
      ? await Product.find({ _id: { $in: productIds }, isActive: true }).lean()
      : [];

  const productMap = new Map<string, ProductLean>();
  for (const p of products) {
    const prod = p as unknown as ProductLean;
    productMap.set(String(prod._id), prod);
  }

  const normalizedDtos: CartItemDTO[] = [];
  const dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];

  for (const entry of combinedMap.values()) {
    const product = productMap.get(entry.productId);
    // Drop missing, inactive, or out-of-stock products
    if (!product || !product.isActive || product.stock <= 0) {
      continue;
    }

    const quantity = Math.min(Math.max(1, Math.floor(entry.quantity)), product.stock);
    const variant = entry.variant?.trim() || "Default";
    const image =
      Array.isArray(product.images) && product.images.length > 0
        ? product.images[0]
        : "/images/products/home.svg";

    normalizedDtos.push({
      productId: entry.productId,
      name: product.name,
      price: product.price,
      image,
      variant,
      quantity,
      stock: product.stock,
    });

    dbItems.push({
      product: new mongoose.Types.ObjectId(entry.productId),
      variant,
      quantity,
    });
  }

  await Cart.findOneAndUpdate(
    { user: new mongoose.Types.ObjectId(userId) },
    { $set: { items: dbItems } },
    { upsert: true, returnDocument: "after" }
  );

  return normalizedDtos;
}

export async function getCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const cart = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) }).lean();
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    return [];
  }

  const map = new Map<string, { productId: string; variant: string; quantity: number }>();
  for (const item of cart.items) {
    const productId = String(item.product);
    const variant = item.variant || "Default";
    const key = makeKey(productId, variant);
    const existing = map.get(key);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      map.set(key, { productId, variant, quantity: item.quantity });
    }
  }

  return normalizeAndPersistCart(userId, map);
}

/**
 * Merges guest localStorage items with the user's saved DB cart:
 * - Same product + variant -> quantities added, capped at available stock
 * - New items -> appended
 * - Inactive/deleted/zero-stock products -> dropped
 */
export async function mergeCart(
  userId: string,
  localItems: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const existingCart = await Cart.findOne({ user: new mongoose.Types.ObjectId(userId) }).lean();
  const combinedMap = new Map<string, { productId: string; variant: string; quantity: number }>();

  if (existingCart && Array.isArray(existingCart.items)) {
    for (const item of existingCart.items) {
      const productId = String(item.product);
      const variant = item.variant || "Default";
      const key = makeKey(productId, variant);
      const prev = combinedMap.get(key);
      if (prev) {
        prev.quantity += item.quantity;
      } else {
        combinedMap.set(key, { productId, variant, quantity: item.quantity });
      }
    }
  }

  for (const item of localItems) {
    if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant || "Default";
    const qty = Math.max(1, Math.floor(item.quantity || 1));
    const key = makeKey(item.productId, variant);
    const prev = combinedMap.get(key);
    if (prev) {
      prev.quantity += qty;
    } else {
      combinedMap.set(key, { productId: item.productId, variant, quantity: qty });
    }
  }

  return normalizeAndPersistCart(userId, combinedMap);
}

export async function updateCart(
  userId: string,
  items: IncomingCartItem[]
): Promise<CartItemDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(userId)) return [];
  await connectToDatabase();

  const map = new Map<string, { productId: string; variant: string; quantity: number }>();
  for (const item of items) {
    if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const variant = item.variant || "Default";
    const qty = Math.max(1, Math.floor(item.quantity || 1));
    const key = makeKey(item.productId, variant);
    const prev = map.get(key);
    if (prev) {
      prev.quantity += qty;
    } else {
      map.set(key, { productId: item.productId, variant, quantity: qty });
    }
  }

  return normalizeAndPersistCart(userId, map);
}
