import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdminPage } from "@/lib/auth-helpers";

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const access = await requireAdminPage("/admin");

  if (!access.authorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
        <Card className="w-full max-w-lg text-center">
          <CardContent className="space-y-4 pt-8 pb-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold">403 &bull; Access Denied</h1>
            <p className="text-sm text-muted-foreground">
              Signed in as <span className="font-semibold text-foreground">{access.user.email}</span> ({access.user.role}). Only administrators can access the Admin Panel.
            </p>
            <Button asChild className="mt-2">
              <Link href="/">Return to Storefront</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 dark:bg-slate-950" />}>
      <AdminShell user={access.user}>{children}</AdminShell>
    </Suspense>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 dark:bg-slate-950">
          <Skeleton className="mx-auto h-64 max-w-7xl" />
        </div>
      }
    >
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
