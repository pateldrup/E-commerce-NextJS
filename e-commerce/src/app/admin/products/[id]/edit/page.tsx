import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { updateProductAction } from "@/actions/product.actions";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { PageHeader } from "@/components/ui/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getProductById } from "@/lib/services/product.service";

async function EditProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const product = await getProductById(id, { includeInactive: true });

  if (!product) {
    notFound();
  }

  const boundUpdateAction = updateProductAction.bind(null, product.id);

  return (
    <AdminProductForm
      initialProduct={product}
      submitAction={boundUpdateAction}
      submitLabel="Save Changes"
    />
  );
}

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Products", href: "/admin/products" },
          { label: "Edit Product" },
        ]}
        title="Edit Product"
        description="Update pricing, stock, variants, image URLs, or storefront visibility."
      />

      <Suspense fallback={<Skeleton className="h-96 max-w-4xl w-full" />}>
        <EditProductContent params={params} />
      </Suspense>
    </div>
  );
}
