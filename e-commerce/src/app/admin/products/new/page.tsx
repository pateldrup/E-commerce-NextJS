import { createProductAction } from "@/actions/product.actions";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import { PageHeader } from "@/components/ui/page-header";

export default function AdminNewProductPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Products", href: "/admin/products" },
          { label: "New Product" },
        ]}
        title="Add New Product"
        description="Add a new product to the catalog with image URLs, variants, and initial stock."
      />

      <AdminProductForm
        submitAction={createProductAction}
        submitLabel="Create Product"
      />
    </div>
  );
}
