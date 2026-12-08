import type { ActorRole, OrderStatus } from "@/lib/order-status";

export type UserRole = ActorRole;

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  createdAt: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemDTO {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock: number;
}

export interface ShippingAddressDTO {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderItemDTO {
  productId: string;
  name: string;
  image: string;
  price: number;
  variant: string;
  quantity: number;
}

export interface OrderStatusHistoryDTO {
  status: OrderStatus;
  changedBy: string;
  role: ActorRole;
  note?: string;
  changedAt: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  items: OrderItemDTO[];
  shippingAddress: ShippingAddressDTO;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: "COD";
  status: OrderStatus;
  statusHistory: OrderStatusHistoryDTO[];
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userImage?: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface RevenueEntryDTO {
  id: string;
  orderId: string;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CategorySummary {
  category: string;
  count: number;
  subCategories: { name: string; count: number }[];
}
