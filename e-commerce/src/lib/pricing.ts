export const FREE_SHIPPING_THRESHOLD = 999;
export const STANDARD_SHIPPING_FEE = 99;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function calculateOrderTotals(subtotal: number) {
  const safeSubtotal = Math.max(0, Math.round(subtotal * 100) / 100);
  const shippingFee = calculateShippingFee(safeSubtotal);
  const total = Math.round((safeSubtotal + shippingFee) * 100) / 100;
  return {
    subtotal: safeSubtotal,
    shippingFee,
    total,
  };
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
