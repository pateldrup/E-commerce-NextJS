"use client";

import { cn } from "@/lib/utils";

export function VariantSelector({
  variants,
  selected,
  onSelect,
}: {
  variants: string[];
  selected: string;
  onSelect: (variant: string) => void;
}) {
  if (!variants || variants.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
        Select Option:{" "}
        <span className="font-semibold text-foreground">{selected}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => {
          const isSelected = variant === selected;
          return (
            <button
              key={variant}
              type="button"
              onClick={() => onSelect(variant)}
              aria-pressed={isSelected}
              className={cn(
                "min-w-11 cursor-pointer border px-3.5 py-2 text-xs font-medium uppercase tracking-wider transition",
                isSelected
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-foreground hover:border-foreground/60"
              )}
            >
              {variant}
            </button>
          );
        })}
      </div>
    </div>
  );
}
