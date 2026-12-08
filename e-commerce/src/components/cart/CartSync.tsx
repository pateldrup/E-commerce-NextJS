"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { saveCartAction, syncCartAfterLogin } from "@/actions/cart.actions";
import { useHydrated } from "@/hooks/use-hydrated";
import { useCartStore } from "@/lib/stores/cart.store";

/**
 * Synchronizes the local Zustand cart with MongoDB across login/logout transitions
 * and debounces subsequent authenticated cart updates to the server.
 */
export function CartSync() {
  const { data: session, status } = useSession();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const clearCart = useCartStore((s) => s.clearCart);
  const setSyncing = useCartStore((s) => s.setSyncing);
  const setSynced = useCartStore((s) => s.setSynced);

  const syncedUserIdRef = useRef<string | null>(null);
  const prevStatusRef = useRef<string>(status);
  const skipNextSaveRef = useRef<boolean>(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync/merge cart whenever session becomes authenticated
  useEffect(() => {
    if (!hydrated) return;

    if (status === "authenticated" && session?.user?.id) {
      const userId = session.user.id;
      if (syncedUserIdRef.current !== userId) {
        let cancelled = false;
        setSyncing(true);
        setSynced(false);
        const localPayload = useCartStore.getState().items.map((item) => ({
          productId: item.productId,
          variant: item.variant,
          quantity: item.quantity,
        }));

        syncCartAfterLogin(localPayload)
          .then((res) => {
            if (cancelled) return;
            if (res.success && Array.isArray(res.data)) {
              skipNextSaveRef.current = true;
              setItems(res.data);
            }
            syncedUserIdRef.current = userId;
            setSynced(true);
          })
          .finally(() => {
            if (!cancelled) setSyncing(false);
          });

        return () => {
          cancelled = true;
        };
      }
    }

    if (status === "unauthenticated" && prevStatusRef.current === "authenticated") {
      syncedUserIdRef.current = null;
      setSynced(false);
      clearCart();
    }

    prevStatusRef.current = status;
  }, [hydrated, status, session?.user?.id, setItems, clearCart, setSyncing, setSynced]);

  // Keep track of status transitions
  useEffect(() => {
    prevStatusRef.current = status;
  }, [status]);

  // Persist subsequent cart edits while logged in
  useEffect(() => {
    if (!hydrated || status !== "authenticated" || !session?.user?.id) return;
    if (syncedUserIdRef.current !== session.user.id) return;

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      const payload = items.map((item) => ({
        productId: item.productId,
        variant: item.variant,
        quantity: item.quantity,
      }));
      void saveCartAction(payload);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [hydrated, status, session?.user?.id, items]);

  return null;
}
