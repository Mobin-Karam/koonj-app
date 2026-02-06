import { api } from "./client";

import type { Notification, Paginated } from "../types/api";

export async function listNotifications(params?: { page?: number; limit?: number; unreadOnly?: boolean }) {
  const res = await api.get<Paginated<Notification>>("/notifications", {
    params: {
      ...params,
      unreadOnly: params?.unreadOnly ? "true" : undefined
    }
  });
  return res.data;
}

export async function markNotificationRead(notificationId: string) {
  const res = await api.patch<{ notification: Notification }>(`/notifications/${notificationId}/read`);
  return res.data.notification;
}

export async function markAllNotificationsRead() {
  const res = await api.patch<{ ok: true; updated: number }>("/notifications/read-all");
  return res.data;
}

