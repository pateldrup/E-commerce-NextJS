import { FileSearch } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function AccountNotFound() {
  return (
    <EmptyState
      icon={<FileSearch className="h-6 w-6 text-primary" aria-hidden="true" />}
      title="Order or Page Not Found"
      description="The order you are looking for does not exist or belongs to another account."
      actionHref="/orders"
      actionLabel="Back to My Orders"
    />
  );
}
