"use client";

import { useFormStatus } from "react-dom";
import { logoutAction } from "@/actions/auth.actions";
import { useCartStore } from "@/lib/stores/cart.store";

function SubmitLogoutButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        className ??
        "w-full rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40"
      }
    >
      {pending ? "Signing out..." : "Logout"}
    </button>
  );
}

export function LogoutButton({ className }: { className?: string }) {
  const clearCart = useCartStore((s) => s.clearCart);

  return (
    <form
      action={async () => {
        clearCart();
        await logoutAction();
      }}
    >
      <SubmitLogoutButton className={className} />
    </form>
  );
}
