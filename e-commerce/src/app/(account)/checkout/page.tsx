import { Suspense } from "react";
import { CheckoutForm } from "@/components/orders/CheckoutForm";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUserPage } from "@/lib/auth-helpers";
import { getCart } from "@/lib/services/cart.service";

async function CheckoutContent() {
  const user = await requireUserPage("/checkout");
  const dbCart = await getCart(user.id);

  return <CheckoutForm defaultName={user.name} initialDbItems={dbCart} />;
}

export default function CheckoutPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
        title="Checkout"
        description="Confirm your delivery address to place your Cash on Delivery order."
      />
      <Suspense fallback={<Skeleton className="h-80 w-full" />}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}
