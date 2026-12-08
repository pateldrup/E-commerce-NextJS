"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-900 bg-slate-900 p-10 text-center text-slate-100">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-950 text-rose-400">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="text-xl font-bold">Admin Panel Error</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">
        Unable to load admin data right now.
      </p>
      <div className="mt-5 flex gap-3">
        <Button onClick={reset} className="gap-2 bg-amber-400 text-slate-950 hover:bg-amber-300">
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          <span>Retry</span>
        </Button>
        <Button asChild variant="outline" className="border-slate-700 text-slate-200 hover:bg-slate-800">
          <Link href="/admin">Admin Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
