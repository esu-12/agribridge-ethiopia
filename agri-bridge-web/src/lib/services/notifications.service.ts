import { apiGet, apiPatch, apiDelete } from "./api.service";
import type { AppNotification, UnreadNotificationCount } from "@/types/notifications";

export const getMyNotifications = () =>
  apiGet<AppNotification[]>("/notifications/my");

export const getUnreadNotificationCount = () =>
  apiGet<UnreadNotificationCount>("/notifications/unread-count");

export const markNotificationAsRead = (id: string) =>
  apiPatch<AppNotification>(`/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  apiPatch<void>("/notifications/read-all");

export const deleteNotification = (id: string) =>
  apiDelete(`/notifications/${id}`);
