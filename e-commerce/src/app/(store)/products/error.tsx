"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProductsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-card p-10 text-center shadow-[var(--shadow-soft)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-foreground">Unable to load products</h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        Something went wrong while fetching the product catalog. Please try again.
      </p>
      <div className="mt-5 flex gap-3">
        <Button onClick={reset} className="gap-2">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>Try again</span>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go Home</Link>
        </Button>
      </div>
    </div>
  );
}
