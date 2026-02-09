import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { openConversation } from "../../api/dm";
import { followPlayer, getPlayer, unfollowPlayer } from "../../api/players";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { XpSummaryCard } from "../../components/XpSummaryCard";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { ProfileStackParamList } from "../../navigation/types";
import type { PublicUser } from "../../types/api";

type Props = NativeStackScreenProps<ProfileStackParamList, "PlayerProfile">;

export function PlayerProfileScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const { loading, error, value, setValue, run } = useAsync<{
    user: PublicUser;
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
  }>();
  const [actionError, setActionError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const data = await getPlayer(route.params.userId);
        return data;
      }),
    [run, route.params.userId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (value?.user?.username)
      navigation.setOptions({ title: value.user.username });
  }, [navigation, value?.user?.username]);

  const isFollowing = useMemo(
    () => Boolean(value?.isFollowing),
    [value?.isFollowing],
  );

  if (!auth.isAuthenticated) {
    return (
      <Screen>
        <Text style={styles.title}>Player</Text>
        <Text style={styles.note}>
          Login to follow players and message them.
        </Text>
      </Screen>
    );
  }

  if (loading && !value) return <LoadingView label="Loading player..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  if (!value) return <ErrorView message="Player not found" onRetry={load} />;

  return (
    <Screen>
      <View style={styles.header}>
        <Avatar name={value.user.username} size={72} />
        <View style={styles.headerText}>
          <Text style={styles.username}>{value.user.username}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Ionicons name="people-outline" size={14} color="#0F172A" />
              <Text style={styles.statText}>
                {value.followersCount} followers
              </Text>
            </View>
            <View style={styles.statPill}>
              <Ionicons name="person-add-outline" size={14} color="#0F172A" />
              <Text style={styles.statText}>
                {value.followingCount} following
              </Text>
            </View>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Progress</Text>
      <XpSummaryCard
        level={value.user.level}
        xpTotal={value.user.xpTotal}
        xpMonthly={value.user.xpMonthly}
      />

      {actionError ? <Text style={styles.error}>{actionError}</Text> : null}

      <View style={styles.actionsRow}>
        <Button
          label={isFollowing ? "Unfollow" : "Follow"}
          variant={isFollowing ? "secondary" : "primary"}
          onPress={async () => {
            setActionError(null);
            try {
              if (isFollowing) await unfollowPlayer(value.user.id);
              else await followPlayer(value.user.id);
              setValue({ ...value, isFollowing: !isFollowing });
            } catch (e: any) {
              setActionError(e?.message ?? "Failed");
            }
          }}
        />
        <Button
          label="Message"
          variant="secondary"
          onPress={async () => {
            setActionError(null);
            try {
              const convo = await openConversation(value.user.id);
              navigation.navigate("Chat", {
                conversationId: convo.id,
                title: value.user.username,
              });
            } catch (e: any) {
              setActionError(e?.message ?? "Failed to start chat");
            }
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  note: { marginTop: 10, color: "#475569", fontWeight: "700" },
  error: { marginTop: 12, color: "#B42318", fontWeight: "800" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  headerText: { flex: 1, gap: 8 },
  username: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statText: { fontWeight: "900", color: "#0F172A" },

  sectionTitle: {
    marginTop: 6,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  actionsRow: {
    marginTop: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
});
