import { apiGet, apiPost, apiPatch, publicApiGet } from "./api.service";
import type {
  TransportProvider,
  DeliveryRequest,
  CreateDeliveryRequestInput,
  CreateTransportProviderInput,
  UpdateDeliveryRequestStatusInput,
  UpdateTransportAvailabilityInput,
} from "@/types/transport";

export const getAvailableTransportProviders = () =>
  publicApiGet<TransportProvider[]>("/transport/providers/available");

export const getMyTransportProvider = () =>
  apiGet<TransportProvider>("/transport/providers/my");

export const createTransportProvider = (input: CreateTransportProviderInput) =>
  apiPost<TransportProvider>("/transport/providers", input);

export const updateMyTransportProvider = (input: Partial<CreateTransportProviderInput>) =>
  apiPatch<TransportProvider>("/transport/providers/my", input);

export const updateTransportAvailability = (input: UpdateTransportAvailabilityInput) =>
  apiPatch<TransportProvider>("/transport/providers/my/availability", input);

export const createDeliveryRequest = (input: CreateDeliveryRequestInput) =>
  apiPost<DeliveryRequest>("/transport/providers/requests", input);

export const getMyDeliveryRequests = () =>
  apiGet<DeliveryRequest[]>("/transport/providers/requests/my");

export const cancelDeliveryRequest = (id: string) =>
  apiPatch<DeliveryRequest>(`/transport/providers/requests/${id}/cancel`);

export const getAvailableDeliveryRequests = () =>
  apiGet<DeliveryRequest[]>("/transport/providers/requests/available");

export const getAssignedDeliveryRequests = () =>
  apiGet<DeliveryRequest[]>("/transport/providers/requests/assigned");

export const updateDeliveryRequestStatus = (
  id: string,
  input: UpdateDeliveryRequestStatusInput,
) => apiPatch<DeliveryRequest>(`/transport/providers/requests/${id}/status`, input);
