import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../api/notifications";
import type { Notification } from "../types/api";
import { connectNotificationsSocket, disconnectNotificationsSocket } from "../realtime/notificationsSocket";
import { useAuth } from "./AuthContext";

type NotificationsContextValue = {
  loading: boolean;
  error: string | null;
  items: Notification[];
  unreadCount: number;
  refresh: () => Promise<void>;
  markRead: (notificationId: string) => Promise<void>;
  markAllRead: () => Promise<void>;
};

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function countUnread(items: Notification[]) {
  return items.reduce((acc, n) => acc + (n.readAt ? 0 : 1), 0);
}

function mergeById(list: Notification[], incoming: Notification) {
  const idx = list.findIndex((n) => n.id === incoming.id);
  if (idx === -1) return [incoming, ...list];
  const next = list.slice();
  next[idx] = { ...next[idx], ...incoming };
  return next;
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<Notification[]>([]);

  const refresh = useCallback(async () => {
    if (!auth.isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const res = await listNotifications({ page: 1, limit: 50 });
      setItems(res.items ?? []);
    } catch (e: any) {
      setError(e?.message ?? "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, [auth.isAuthenticated]);

  const markRead = useCallback(
    async (notificationId: string) => {
      if (!auth.isAuthenticated) return;
      try {
        // Optimistic update for snappy UI.
        setItems((prev) =>
          prev.map((n) => (n.id === notificationId ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n))
        );
        const updated = await markNotificationRead(notificationId);
        setItems((prev) => prev.map((n) => (n.id === updated.id ? { ...n, ...updated } : n)));
      } catch {
        // If it fails, a refresh will reconcile.
      }
    },
    [auth.isAuthenticated]
  );

  const markAllRead = useCallback(async () => {
    if (!auth.isAuthenticated) return;
    try {
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
      await markAllNotificationsRead();
    } catch {
      // best effort
    }
  }, [auth.isAuthenticated]);

  useEffect(() => {
    if (!auth.token) {
      setItems([]);
      setError(null);
      setLoading(false);
      disconnectNotificationsSocket();
      return;
    }

    void refresh();

    const socket = connectNotificationsSocket(auth.token);
    const onCreated = (payload: any) => {
      if (!payload?.id) return;
      const n: Notification = {
        id: String(payload.id),
        type: String(payload.type ?? ""),
        title: String(payload.title ?? "Notification"),
        body: typeof payload.body === "string" ? payload.body : undefined,
        data: payload.data,
        readAt: payload.readAt ? String(payload.readAt) : null,
        createdAt: payload.createdAt ? String(payload.createdAt) : undefined,
        updatedAt: payload.updatedAt ? String(payload.updatedAt) : undefined
      };

      setItems((prev) => mergeById(prev, n));
    };

    const onUpdated = (payload: any) => {
      if (!payload?.id) return;
      const n: Notification = {
        id: String(payload.id),
        type: String(payload.type ?? ""),
        title: String(payload.title ?? "Notification"),
        body: typeof payload.body === "string" ? payload.body : undefined,
        data: payload.data,
        readAt: payload.readAt ? String(payload.readAt) : null,
        createdAt: payload.createdAt ? String(payload.createdAt) : undefined,
        updatedAt: payload.updatedAt ? String(payload.updatedAt) : undefined
      };

      setItems((prev) => prev.map((x) => (x.id === n.id ? { ...x, ...n } : x)));
    };

    socket.on("notification.created", onCreated);
    socket.on("notification.updated", onUpdated);

    return () => {
      socket.off("notification.created", onCreated);
      socket.off("notification.updated", onUpdated);
    };
  }, [auth.token, refresh]);

  const unreadCount = useMemo(() => countUnread(items), [items]);

  const value = useMemo<NotificationsContextValue>(
    () => ({ loading, error, items, unreadCount, refresh, markRead, markAllRead }),
    [loading, error, items, unreadCount, refresh, markRead, markAllRead]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}

