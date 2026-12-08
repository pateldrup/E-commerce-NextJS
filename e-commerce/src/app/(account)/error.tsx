"use client";

import { AlertCircle, RotateCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AccountError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-destructive/30 bg-card p-10 text-center shadow-[var(--shadow-soft)]">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold text-foreground">Something went wrong</h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        We couldn&apos;t load your account or order details right now.
      </p>
      <div className="mt-5 flex gap-3">
        <Button onClick={reset} className="gap-2">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>Try again</span>
        </Button>
        <Button asChild variant="outline">
          <Link href="/orders">My Orders</Link>
        </Button>
      </div>
    </div>
  );
}
