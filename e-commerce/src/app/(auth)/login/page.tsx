import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionUser } from "@/lib/auth-helpers";

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
    error?: string;
  }>;
}) {
  const [user, params] = await Promise.all([getSessionUser(), searchParams]);
  const callbackUrl =
    params.callbackUrl && params.callbackUrl.startsWith("/") && !params.callbackUrl.startsWith("//")
      ? params.callbackUrl
      : "/";

  if (user) {
    redirect(callbackUrl);
  }

  return (
    <LoginForm
      callbackUrl={callbackUrl}
      registered={params.registered === "1"}
      authError={params.error}
    />
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    registered?: string;
    error?: string;
  }>;
}) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to manage your orders, wishlist, and checkout.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
