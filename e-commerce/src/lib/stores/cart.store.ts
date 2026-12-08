"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

export interface CartState {
  items: CartItemDTO[];
  isSyncing: boolean;
  isSynced: boolean;
  setSyncing: (syncing: boolean) => void;
  setSynced: (synced: boolean) => void;
  addItem: (item: Omit<CartItemDTO, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
  setItems: (items: CartItemDTO[]) => void;
}

function clampQty(qty: number, stock: number): number {
  const max = Math.max(1, stock);
  return Math.min(Math.max(1, qty), max);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isSyncing: false,
      isSynced: false,
      setSyncing: (isSyncing) => set({ isSyncing }),
      setSynced: (isSynced) => set({ isSynced }),
      addItem: (incoming) =>
        set((state) => {
          if (incoming.stock <= 0) return state;
          const addQty = Math.max(1, incoming.quantity ?? 1);
          const idx = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.variant === incoming.variant
          );

          if (idx > -1) {
            const next = [...state.items];
            const existing = next[idx];
            const effectiveStock = Math.max(existing.stock, incoming.stock);
            next[idx] = {
              ...existing,
              name: incoming.name,
              price: incoming.price,
              image: incoming.image,
              stock: effectiveStock,
              quantity: clampQty(existing.quantity + addQty, effectiveStock),
            };
            return { items: next };
          }

          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant: incoming.variant,
                stock: incoming.stock,
                quantity: clampQty(addQty, incoming.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: clampQty(i.quantity + 1, i.stock) }
              : i
          ),
        })),
      decreaseQuantity: (productId, variant) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.variant === variant
              ? { ...i, quantity: Math.max(1, i.quantity - 1) }
              : i
          ),
        })),
      clearCart: () => set({ items: [] }),
      setItems: (items) =>
        set({
          items: items.map((item) => ({
            ...item,
            quantity: clampQty(item.quantity, item.stock),
          })),
        }),
    }),
    {
      name: "ecommerce-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
