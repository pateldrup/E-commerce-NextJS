import { Suspense } from "react";
import { WishlistView } from "@/components/store/WishlistView";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";
import { listProducts } from "@/lib/services/product.service";

async function WishlistContent() {
  await requireUserPage("/wishlist");
  const { items } = await listProducts({ limit: 50, onlyActive: true });

  return <WishlistView products={items} />;
}

export default function WishlistPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Wishlist" }]}
        title="My Wishlist"
        description="Products you have saved for later."
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}
