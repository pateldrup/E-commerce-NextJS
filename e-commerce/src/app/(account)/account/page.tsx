import Link from "next/link";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";

async function ProfileContent() {
  const user = await requireUserPage("/account");

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Profile" }]}
        title="My Profile"
        description="View your account details and quick shortcuts."
      />

      <Card>
        <CardContent className="space-y-6 pt-6">
          <dl className="grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Name
              </dt>
              <dd className="mt-1 text-base font-semibold text-foreground">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </dt>
              <dd className="mt-1 text-base font-medium text-foreground">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Role
              </dt>
              <dd className="mt-1">
                <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                  {user.role}
                </Badge>
              </dd>
            </div>
          </dl>

          <Separator />

          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/orders">View My Orders</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/wishlist">View Wishlist</Link>
            </Button>
            {user.role === "ADMIN" && (
              <Button asChild variant="secondary">
                <Link href="/admin">Open Admin Panel</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton className="h-56 w-full" />}>
      <ProfileContent />
    </Suspense>
  );
}
