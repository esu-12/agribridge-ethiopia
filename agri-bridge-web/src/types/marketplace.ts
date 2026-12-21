import type { DecimalValue, Nullable } from "./common";

export type ProductStatus = "AVAILABLE" | "SOLD" | "INACTIVE";

export interface MarketplaceProduct {
  id: string;
  sellerId: string;
  name: string;
  description: string;
  category: string;
  quantity: DecimalValue;
  unit: string;
  pricePerUnit: DecimalValue;
  currency: string;
  region: Nullable<string>;
  zone: Nullable<string>;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

export interface MarketplaceOrder {
  id: string;
  productId: string;
  buyerId: string;
  sellerId: string;
  quantity: DecimalValue;
  pricePerUnit: DecimalValue;
  totalPrice: DecimalValue;
  deliveryRegion: string;
  deliveryZone: Nullable<string>;
  deliveryAddress: Nullable<string>;
  status: OrderStatus;
  notes: Nullable<string>;
  product?: MarketplaceProduct;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  productId: string;
  quantity: number;
  deliveryRegion: string;
  deliveryZone?: string;
  deliveryAddress?: string;
  notes?: string;
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
}
