"use client";

import { X } from "lucide-react";
import { useState } from "react";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative bg-[#1C1C1C] px-8 py-2 text-[11px] font-normal text-zinc-200 sm:text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-1 text-center">
        <span>Free Shipping on orders ₹999+</span>
        <span className="hidden text-zinc-500 sm:inline">&bull;</span>
        <span>7-Day Easy Returns</span>
        <span className="hidden text-zinc-500 sm:inline">&bull;</span>
        <span>Cash on Delivery Available</span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white sm:right-4"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
