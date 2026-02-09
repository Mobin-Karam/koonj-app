import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { listConversations } from "../../api/dm";
import { Avatar } from "../../components/Avatar";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { useAsync } from "../../hooks/useAsync";
import type { ProfileStackParamList } from "../../navigation/types";
import { connectDmSocket } from "../../realtime/dmSocket";
import type { DmConversation } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<ProfileStackParamList, "Messages">;

function formatPreviewTime(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";

  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();

  if (sameDay) return d.toISOString().slice(11, 16);
  return d.toISOString().slice(0, 10);
}

export function MessagesScreen({ navigation }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const { loading, error, value, setValue, run } = useAsync<{
    items: DmConversation[];
  }>();
  const lastRefetchAt = useRef(0);

  const load = useCallback(
    () =>
      run(async () => {
        const items = await listConversations();
        return { items };
      }),
    [run],
  );

  useFocusEffect(
    useCallback(() => {
      // Keep the list in sync (initial focus + returning from Chat).
      void load();
    }, [load]),
  );

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate("Players")}
          style={({ pressed }) => [
            styles.headerBtn,
            { borderColor: colors.border, backgroundColor: colors.surface2 },
            pressed ? styles.pressed : null,
          ]}
        >
          <Ionicons name="person-add-outline" size={16} color={colors.text} />
          <Text style={[styles.headerBtnText, { color: colors.text }]}>
            Players
          </Text>
        </Pressable>
      ),
    });
  }, [colors.border, colors.surface2, colors.text, navigation]);

  useEffect(() => {
    if (!auth.token) return;

    const socket = connectDmSocket(auth.token);

    const onCreated = (payload: any) => {
      if (!payload?.conversationId) return;
      const conversationId = String(payload.conversationId);
      const lastMessageBody =
        typeof payload.body === "string" ? payload.body : "";
      const lastMessageAt = payload.createdAt
        ? String(payload.createdAt)
        : new Date().toISOString();
      const lastMessageSender = payload.sender?.id
        ? String(payload.sender.id)
        : null;

      setValue((prev) => {
        const list = prev?.items ?? [];
        const idx = list.findIndex((c) => c.id === conversationId);
        if (idx === -1) {
          // New conversation (or list is stale). Refetch once in a while.
          const now = Date.now();
          if (now - lastRefetchAt.current > 1000) {
            lastRefetchAt.current = now;
            void load();
          }
          return prev;
        }

        const updated: DmConversation = {
          ...list[idx],
          lastMessageBody,
          lastMessageAt,
          lastMessageSender,
        };

        const next = [updated, ...list.filter((_, i) => i !== idx)];
        return { items: next };
      });
    };

    socket.on("dm.message.created", onCreated);
    return () => {
      socket.off("dm.message.created", onCreated);
    };
  }, [auth.token, load, setValue]);

  const items = useMemo(() => value?.items ?? [], [value]);

  if (!auth.isAuthenticated) {
    return (
      <Screen>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("profile.messages")}
        </Text>
        <Text style={[styles.note, { color: colors.textMuted }]}>
          {i18n.t("profile.loginToView")}
        </Text>
      </Screen>
    );
  }

  if (loading && !value) return <LoadingView label="Loading messages..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <Screen>
      <Text style={[styles.title, { color: colors.text }]}>
        {i18n.t("profile.messages")}
      </Text>

      <FlatList
        data={items}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        onRefresh={load}
        refreshing={loading}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate("Chat", {
                conversationId: item.id,
                title: item.otherUser?.username ?? "Chat",
              })
            }
            style={({ pressed }) => [
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.surface },
              pressed ? styles.pressed : null,
            ]}
          >
            <View style={[styles.cardRow, rtlRowStyle()]}>
              <Avatar name={item.otherUser?.username ?? "?"} size={46} />

              <View style={styles.left}>
                <View style={[styles.topRow, rtlRowStyle()]}>
                  <Text
                    style={[
                      styles.username,
                      { color: colors.text },
                      rtlTextStyle(),
                    ]}
                    numberOfLines={1}
                  >
                    {item.otherUser?.username ?? "Unknown"}
                  </Text>
                  <Text style={[styles.time, { color: colors.textMuted }]}>
                    {formatPreviewTime(item.lastMessageAt)}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.preview,
                    { color: colors.textMuted },
                    rtlTextStyle(),
                  ]}
                  numberOfLines={1}
                >
                  {item.lastMessageBody ? item.lastMessageBody : "Say hi"}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.placeholder}
              />
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No messages yet
            </Text>
            <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
              Go to Players and start a chat.
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "900" },
  note: { marginTop: 10, fontWeight: "700" },
  list: { gap: 12, paddingTop: 14, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  pressed: { opacity: 0.95 },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  left: { flex: 1, gap: 6 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  username: { fontSize: 16, fontWeight: "900" },
  time: { fontWeight: "800" },
  preview: { fontWeight: "700" },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900" },
  emptyBody: { fontWeight: "700" },

  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  headerBtnText: { fontWeight: "900" },
});
