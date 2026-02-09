import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import type { ProfileStackParamList } from "../navigation/types";
import type { Notification } from "../types/api";
import { rtlRowStyle, rtlTextStyle } from "../ui/rtl";

type Props = NativeStackScreenProps<ProfileStackParamList, "Notifications">;

function iconForType(type: string) {
  if (type.startsWith("dm.")) return "mail-unread-outline";
  if (type.startsWith("community.comment")) return "chatbox-ellipses-outline";
  if (type.startsWith("community.post")) return "people-outline";
  if (type.startsWith("community.event")) return "calendar-outline";
  if (type.startsWith("community.poll")) return "stats-chart-outline";
  if (type.startsWith("hub.")) return "grid-outline";
  if (type.startsWith("game.")) return "game-controller-outline";
  return "notifications-outline";
}

function formatWhen(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString();
}

function getDataId(data: unknown, key: string): string | null {
  if (!data || typeof data !== "object") return null;
  const v = (data as any)[key];
  return typeof v === "string" && v ? v : null;
}

export function NotificationsScreen({ navigation }: Props) {
  const auth = useAuth();
  const notif = useNotifications();

  const items = useMemo(() => notif.items, [notif.items]);

  if (!auth.isAuthenticated) {
    return (
      <Screen>
        <Text style={styles.title}>Notifications</Text>
        <Text style={styles.note}>Login to see notifications.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={[styles.header, rtlRowStyle()]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, rtlTextStyle()]}>Notifications</Text>
          <Text style={[styles.meta, rtlTextStyle()]}>
            {notif.unreadCount
              ? `${notif.unreadCount} unread`
              : "All caught up"}
          </Text>
        </View>

        <Button
          label="Mark all read"
          variant="secondary"
          onPress={() => void notif.markAllRead()}
        />
      </View>

      {notif.error ? <Text style={styles.error}>{notif.error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        refreshing={notif.loading}
        onRefresh={() => void notif.refresh()}
        renderItem={({ item }) => (
          <NotificationRow
            item={item}
            onPress={async () => {
              if (!item.readAt) await notif.markRead(item.id);

              // Deep-link into relevant screens when possible.
              const postId = getDataId(item.data, "postId");
              const gameId = getDataId(item.data, "gameId");
              const conversationId = getDataId(item.data, "conversationId");

              if (postId) {
                (navigation.getParent() as any)?.navigate("CommunityTab", {
                  screen: "PostDetails",
                  params: { postId },
                });
                return;
              }

              if (gameId) {
                (navigation.getParent() as any)?.navigate("GamesTab", {
                  screen: "GameDetails",
                  params: { gameId },
                });
                return;
              }

              if (conversationId) {
                navigation.navigate("Chat", { conversationId, title: "Chat" });
              }
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyBody}>
              You’ll see hub/game updates, community activity, and messages
              here.
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

function NotificationRow({
  item,
  onPress,
}: {
  item: Notification;
  onPress: () => void | Promise<void>;
}) {
  const unread = !item.readAt;
  const when = formatWhen(item.createdAt);
  const icon = iconForType(item.type ?? "");

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        unread ? styles.rowUnread : null,
        pressed ? styles.pressed : null,
      ]}
    >
      <View style={[styles.rowTop, rtlRowStyle()]}>
        <View
          style={[styles.iconBadge, unread ? styles.iconBadgeUnread : null]}
        >
          <Ionicons
            name={icon as any}
            size={16}
            color={unread ? "#0B5FFF" : "#475569"}
          />
        </View>
        <View style={styles.rowMain}>
          <View style={[styles.titleRow, rtlRowStyle()]}>
            <Text style={[styles.rowTitle, rtlTextStyle()]} numberOfLines={2}>
              {item.title}
            </Text>
            {unread ? <View style={styles.dot} /> : null}
          </View>
          {item.body ? (
            <Text style={[styles.rowBody, rtlTextStyle()]} numberOfLines={2}>
              {item.body}
            </Text>
          ) : null}
        </View>
      </View>

      {when ? <Text style={styles.when}>{when}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  headerLeft: { flex: 1, gap: 6 },
  title: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  meta: { color: "#64748B", fontWeight: "800" },
  note: { marginTop: 10, color: "#475569", fontWeight: "700" },
  error: { marginTop: 10, color: "#B42318", fontWeight: "800" },

  list: { gap: 12, paddingTop: 14, paddingBottom: 24 },
  row: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  rowUnread: { borderColor: "#BFDBFE", backgroundColor: "#EFF6FF" },
  pressed: { opacity: 0.95 },

  rowTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  iconBadgeUnread: { backgroundColor: "#DBEAFE", borderColor: "#BFDBFE" },
  rowMain: { flex: 1, gap: 6 },
  titleRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  rowTitle: { flex: 1, fontWeight: "900", color: "#0F172A" },
  dot: { width: 8, height: 8, borderRadius: 99, backgroundColor: "#0B5FFF" },
  rowBody: { color: "#334155", fontWeight: "700", lineHeight: 20 },
  when: { color: "#94A3B8", fontWeight: "800" },

  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900", color: "#0F172A" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
