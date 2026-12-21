import { apiGet, apiPost, apiPatch } from "./api.service";
import type {
  MarketplaceOrder,
  CreateOrderInput,
  UpdateOrderStatusInput,
} from "@/types/marketplace";

export function createMarketplaceOrder(
  input: CreateOrderInput,
): Promise<MarketplaceOrder> {
  return apiPost<MarketplaceOrder>("/marketplace/orders", input);
}

export function getMyPurchases(): Promise<MarketplaceOrder[]> {
  return apiGet<MarketplaceOrder[]>("/marketplace/orders/purchases");
}

export function getMySales(): Promise<MarketplaceOrder[]> {
  return apiGet<MarketplaceOrder[]>("/marketplace/orders/sales");
}

export function updateMarketplaceOrderStatus(
  orderId: string,
  input: UpdateOrderStatusInput,
): Promise<MarketplaceOrder> {
  return apiPatch<MarketplaceOrder>(
    `/marketplace/orders/${orderId}/status`,
    input,
  );
}
