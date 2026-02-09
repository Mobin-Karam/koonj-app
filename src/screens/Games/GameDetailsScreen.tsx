import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { getGame } from "../../api/games";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { GamesStackParamList } from "../../navigation/types";
import { getGameProgress } from "../../storage/progressStorage";
import type { GameMap } from "../../types/api";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<GamesStackParamList, "GameDetails">;

export function GameDetailsScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const { loading, error, value, run } = useAsync<any>();
  const { colors } = useAppTheme();
  const [countdown, setCountdown] = useState<number | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const game = await getGame(route.params.gameId);
        const progress = auth.user
          ? await getGameProgress(auth.user.id, game.id)
          : null;
        return { game, progress };
      }),
    [run, route.params.gameId, auth.user],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const game = value?.game;
  const maps: GameMap[] = useMemo(
    () =>
      (game?.maps ?? []).slice().sort((a: any, b: any) => a.order - b.order),
    [game],
  );

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (game?.startsAt) {
      const update = () => {
        const ms = new Date(game.startsAt).getTime() - Date.now();
        setCountdown(ms > 0 ? Math.ceil(ms / 1000) : 0);
      };
      update();
      interval = setInterval(update, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [game?.startsAt]);

  if (loading && !value) return <LoadingView label="Loading game..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  if (!game) return <ErrorView message="Game not found" onRetry={load} />;

  return (
    <Screen>
      <Text style={styles.title}>{game.title}</Text>
      {game.description ? (
        <Text style={styles.desc}>{game.description}</Text>
      ) : null}
      <View style={styles.metaRow}>
        <Text style={styles.meta}>
          {game.category?.name ?? "Uncategorized"}
        </Text>
        <Text style={styles.meta}>{maps.length + " maps"}</Text>
      </View>

      {countdown !== null ? (
        <View
          style={[
            styles.countdownCard,
            {
              borderColor: colors.primaryBorder,
              backgroundColor: colors.primarySoft,
            },
          ]}
        >
          <Ionicons name="time-outline" size={18} color={colors.primary} />
          <Text style={[styles.countdownText, { color: colors.primary }]}>
            {countdown > 0 ? `Starts in ${countdown}s` : "Starting now"}
          </Text>
        </View>
      ) : null}

      <View style={styles.xpInfoCard}>
        <Ionicons name="flash-outline" size={18} color="#B45309" />
        <View style={styles.xpInfoText}>
          <Text style={styles.xpInfoTitle}>Earn XP while you play</Text>
          <Text style={styles.xpInfoBody}>
            Correct step guess: +10 XP. Solve all steps to complete a map.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Maps</Text>
      <FlatList
        data={maps}
        keyExtractor={(item) => item._id ?? item.name}
        contentContainerStyle={styles.list}
        renderItem={({ item, index }) => {
          const unlocked = value?.progress?.unlockedByMap?.[String(index)] ?? 0;
          const stepsCount = item.steps?.length ?? 0;
          const rewardXp = stepsCount * 10;
          return (
            <Pressable
              onPress={() =>
                navigation.navigate("GameMap", {
                  gameId: game.id,
                  mapIndex: index,
                })
              }
              style={({ pressed }) => [
                styles.card,
                pressed ? styles.pressed : null,
              ]}
            >
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardMeta}>
                Steps: {stepsCount} · Reward: {rewardXp} XP
              </Text>
              <Text style={styles.cardMetaMuted}>
                Unlocked up to order: {unlocked}
              </Text>
            </Pressable>
          );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "900" },
  desc: { marginTop: 8, color: "#333" },
  metaRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  meta: { color: "#666", fontWeight: "700" },
  xpInfoCard: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#FDE68A",
    backgroundColor: "#FFFBEB",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  xpInfoText: { flex: 1, gap: 2 },
  xpInfoTitle: { fontWeight: "900", color: "#92400E" },
  xpInfoBody: { color: "#92400E", fontWeight: "700", lineHeight: 18 },
  countdownCard: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  countdownText: { fontWeight: "800" },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "900",
  },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 6,
  },
  pressed: { opacity: 0.95 },
  cardTitle: { fontSize: 16, fontWeight: "900" },
  cardMeta: { color: "#0F172A", fontWeight: "800" },
  cardMetaMuted: { color: "#475569", fontWeight: "700" },
});
