import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { openConversation } from "../../api/dm";
import { followPlayer, searchPlayers, unfollowPlayer } from "../../api/players";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { ProfileStackParamList } from "../../navigation/types";
import type { PublicUser } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<ProfileStackParamList, "Players">;

export function PlayersScreen({ navigation }: Props) {
  const auth = useAuth();
  const { loading, error, value, setValue, run } = useAsync<{
    items: PublicUser[];
  }>();
  const [q, setQ] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const items = useMemo(() => value?.items ?? [], [value]);

  const search = useCallback(() => {
    const query = q.trim();
    if (!query) {
      setFormError("Type a username to search.");
      return Promise.resolve();
    }

    setFormError(null);
    return run(async () => {
      const data = await searchPlayers({ q: query, page: 1, limit: 30 });
      return { items: data.items };
    });
  }, [q, run]);

  if (!auth.isAuthenticated) {
    return (
      <Screen>
        <Text style={styles.title}>Players</Text>
        <Text style={styles.note}>
          Login to search players, follow them, and send messages.
        </Text>
      </Screen>
    );
  }

  if (error && !value) return <ErrorView message={error} onRetry={search} />;

  return (
    <Screen>
      <Text style={styles.title}>Players</Text>

      <View style={[styles.searchRow, rtlRowStyle()]}>
        <View style={[styles.searchBox, rtlRowStyle()]}>
          <Ionicons name="search-outline" size={18} color="#64748B" />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search by username..."
            placeholderTextColor="#94A3B8"
            autoCapitalize="none"
            style={[styles.searchInput, rtlTextStyle()]}
            onSubmitEditing={() => void search()}
            returnKeyType="search"
          />
        </View>
        <Button
          label={loading ? "..." : "Search"}
          onPress={() => void search()}
          disabled={loading}
        />
      </View>

      {formError ? <Text style={styles.error}>{formError}</Text> : null}

      {loading && !value ? <LoadingView label="Searching..." /> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const isFollowing = Boolean(item.isFollowing);
          return (
            <Pressable
              onPress={() =>
                navigation.navigate("PlayerProfile", { userId: item.id })
              }
              style={({ pressed }) => [
                styles.card,
                pressed ? styles.pressed : null,
              ]}
            >
              <View style={[styles.cardTop, rtlRowStyle()]}>
                <View style={[styles.userRow, rtlRowStyle()]}>
                  <Avatar name={item.username} size={42} />
                  <View style={styles.userCol}>
                    <Text style={styles.username} numberOfLines={1}>
                      {item.username}
                    </Text>
                    <Text style={styles.meta}>
                      Lv {item.level} · {item.xpTotal} XP
                    </Text>
                  </View>
                </View>

                <View style={[styles.actions, rtlRowStyle()]}>
                  <Pressable
                    onPress={async () => {
                      try {
                        if (isFollowing) await unfollowPlayer(item.id);
                        else await followPlayer(item.id);
                        setValue({
                          items: items.map((u) =>
                            u.id === item.id
                              ? { ...u, isFollowing: !isFollowing }
                              : u,
                          ),
                        });
                      } catch (e: any) {
                        setFormError(e?.message ?? "Failed to update follow");
                      }
                    }}
                    style={({ pressed }) => [
                      styles.followBtn,
                      isFollowing ? styles.followBtnOn : styles.followBtnOff,
                      pressed ? styles.pressed : null,
                    ]}
                  >
                    <Ionicons
                      name={isFollowing ? "heart" : "heart-outline"}
                      size={16}
                      color={isFollowing ? "white" : "#0B5FFF"}
                    />
                    <Text
                      style={[
                        styles.followText,
                        isFollowing
                          ? styles.followTextOn
                          : styles.followTextOff,
                      ]}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={async () => {
                      try {
                        const convo = await openConversation(item.id);
                        navigation.navigate("Chat", {
                          conversationId: convo.id,
                          title: item.username,
                        });
                      } catch (e: any) {
                        setFormError(e?.message ?? "Failed to start chat");
                      }
                    }}
                    style={({ pressed }) => [
                      styles.msgBtn,
                      pressed ? styles.pressed : null,
                    ]}
                  >
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={16}
                      color="#0F172A"
                    />
                    <Text style={styles.msgText}>Message</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          value ? (
            <Text style={styles.note}>
              No players found. Try another username.
            </Text>
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  note: { marginTop: 10, color: "#475569", fontWeight: "700" },
  error: { marginTop: 10, color: "#B42318", fontWeight: "800" },

  searchRow: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "white",
  },
  searchInput: { flex: 1, fontWeight: "800", color: "#0F172A" },

  list: { gap: 12, paddingTop: 14, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 12,
  },
  pressed: { opacity: 0.95 },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  userRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  userCol: { flex: 1, gap: 4 },
  username: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  meta: { color: "#475569", fontWeight: "800" },

  actions: { flexDirection: "row", gap: 8, alignItems: "center" },
  followBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  followBtnOff: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
  followBtnOn: { backgroundColor: "#0B5FFF", borderColor: "#0B5FFF" },
  followText: { fontWeight: "900" },
  followTextOff: { color: "#0B5FFF" },
  followTextOn: { color: "white" },
  msgBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  msgText: { fontWeight: "900", color: "#0F172A" },
});
