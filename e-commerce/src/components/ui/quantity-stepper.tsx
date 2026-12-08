"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  max = 99,
  min = 1,
  onChange,
  disabled = false,
  className,
}: {
  value: number;
  max?: number;
  min?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  className?: string;
}) {
  const safeMax = Math.max(min, max);

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full bg-secondary",
        className
      )}
    >
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label="Decrease quantity"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-l-full text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className="min-w-9 px-1.5 text-center text-sm font-semibold tabular-nums text-foreground"
      >
        {value}
      </span>
      <button
        type="button"
        disabled={disabled || value >= safeMax}
        onClick={() => onChange(Math.min(safeMax, value + 1))}
        aria-label="Increase quantity"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-r-full text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
