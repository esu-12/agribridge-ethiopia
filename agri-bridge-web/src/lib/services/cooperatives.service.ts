import { apiGet, apiPost, apiPatch, publicApiGet } from "./api.service";
import type {
  Cooperative,
  CooperativeMembership,
  CreateCooperativeInput,
  CreateMembershipInput,
  ReviewMembershipInput,
} from "@/types/cooperatives";

export const getCooperatives = () =>
  publicApiGet<Cooperative[]>("/cooperatives");

export const getCooperative = (id: string) =>
  publicApiGet<Cooperative>(`/cooperatives/${id}`);

export const createCooperative = (input: CreateCooperativeInput) =>
  apiPost<Cooperative>("/cooperatives", input);

export const getMyCooperative = () =>
  apiGet<Cooperative>("/cooperatives/my");

export const updateMyCooperative = (id: string, input: Partial<CreateCooperativeInput>) =>
  apiPatch<Cooperative>(`/cooperatives/${id}`, input);

export const getCooperativeMemberships = (id: string) =>
  apiGet<CooperativeMembership[]>(`/cooperatives/${id}/memberships`);

export const getMyMemberships = () =>
  apiGet<CooperativeMembership[]>("/cooperatives/memberships/my");

export const requestCooperativeMembership = (input: CreateMembershipInput) =>
  apiPost<CooperativeMembership>("/cooperatives/memberships", input);

export const reviewCooperativeMembership = (id: string, input: ReviewMembershipInput) =>
  apiPatch<CooperativeMembership>(`/cooperatives/memberships/${id}/review`, input);

export const leaveCooperative = (id: string) =>
  apiPatch<CooperativeMembership>(`/cooperatives/memberships/${id}/leave`);
