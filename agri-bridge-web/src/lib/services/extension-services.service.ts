import { apiGet, apiPost, apiPatch } from "./api.service";
import type {
  ExtensionRequest,
  CreateExtensionRequestInput,
  RespondExtensionRequestInput,
} from "@/types/extension-services";

export const getMyExtensionRequests = () =>
  apiGet<ExtensionRequest[]>("/extension-services/requests/my");

export const getExtensionRequests = () =>
  apiGet<ExtensionRequest[]>("/extension-services/requests");

export const createExtensionRequest = (input: CreateExtensionRequestInput) =>
  apiPost<ExtensionRequest>("/extension-services/requests", input);

export const closeExtensionRequest = (id: string) =>
  apiPatch<ExtensionRequest>(`/extension-services/requests/${id}/close`);

export const respondToExtensionRequest = (
  id: string,
  input: RespondExtensionRequestInput,
) => apiPatch<ExtensionRequest>(`/extension-services/requests/${id}/respond`, input);

export const assignExtensionRequestToSelf = (id: string) =>
  apiPatch<ExtensionRequest>(`/extension-services/requests/${id}/assign`);
