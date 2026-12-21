import { apiGet, apiPost, apiPatch, publicApiGet, buildQuery } from "./api.service";
import type {
  CommunityAnnouncement,
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from "@/types/community";

export const getAnnouncements = (filters: { region?: string; zone?: string } = {}) =>
  publicApiGet<CommunityAnnouncement[]>(`/community/announcements${buildQuery(filters)}`);

export const getMyAnnouncements = () =>
  apiGet<CommunityAnnouncement[]>("/community/announcements/my");

export const createAnnouncement = (input: CreateAnnouncementInput) =>
  apiPost<CommunityAnnouncement>("/community/announcements", input);

export const updateAnnouncement = (id: string, input: UpdateAnnouncementInput) =>
  apiPatch<CommunityAnnouncement>(`/community/announcements/${id}`, input);

export const publishAnnouncement = (id: string) =>
  apiPatch<CommunityAnnouncement>(`/community/announcements/${id}/publish`);

export const archiveAnnouncement = (id: string) =>
  apiPatch<CommunityAnnouncement>(`/community/announcements/${id}/archive`);
