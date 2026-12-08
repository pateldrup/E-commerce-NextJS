import { StatusBadge } from "@/components/ui/status-badge";
import type { OrderStatus } from "@/lib/order-status";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <StatusBadge status={status} />;
}
