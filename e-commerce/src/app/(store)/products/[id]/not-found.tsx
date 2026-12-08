import { PackageX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function ProductNotFound() {
  return (
    <EmptyState
      icon={<PackageX className="h-6 w-6 text-destructive" aria-hidden="true" />}
      title="Product Not Found"
      description="This product may have been removed, archived, or is currently unavailable."
      actionHref="/products"
      actionLabel="Browse All Products"
      className="my-8"
    />
  );
}
