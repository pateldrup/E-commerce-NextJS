import { Suspense } from "react";
import { AccountSidebar } from "@/components/orders/AccountSidebar";
import { Footer } from "@/components/store/Footer";
import { Navbar } from "@/components/store/Navbar";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionUser } from "@/lib/auth-helpers";

async function AccountGuard({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  // Do not render protected account chrome for guests; each page redirects with its exact callbackUrl.
  if (!user) {
    return <>{children}</>;
  }

  return (
    <Container className="grid gap-8 py-8 md:py-12 lg:grid-cols-[260px_1fr] lg:items-start">
      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <AccountSidebar user={user} />
      </Suspense>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <Container className="py-8">
              <Skeleton className="h-64 w-full" />
            </Container>
          }
        >
          <AccountGuard>{children}</AccountGuard>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
