import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { listGames } from "../../api/games";
import { listCategories } from "../../api/hubs";
import { getLeaderboard } from "../../api/leaderboard";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TabSwipeContainer } from "../../components/TabSwipeContainer";
import { XpSummaryCard } from "../../components/XpSummaryCard";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { useAsync } from "../../hooks/useAsync";
import type { GamesStackParamList } from "../../navigation/types";
import type {
  Game,
  HubCategory,
  LeaderboardEntry,
  LeaderboardResponse,
} from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<GamesStackParamList, "GamesHome">;

export function GamesListScreen({ navigation, route }: Props) {
  const i18n = useI18n();
  const { loading, error, value, run } = useAsync<{
    categories: HubCategory[];
    leaderboard: LeaderboardResponse | null;
  }>();
  const {
    loading: gamesLoading,
    error: gamesError,
    value: gamesValue,
    run: runGames,
  } = useAsync<{ items: Game[] }>();
  const {
    loading: hubsLoading,
    error: hubsError,
    value: hubsValue,
    run: runHubs,
  } = useAsync<HubCategory[]>();

  const [selectedHubId, setSelectedHubId] = useState<string | null>(
    route.params?.categoryId ?? null,
  );
  const [hubQuery, setHubQuery] = useState("");

  useEffect(() => {
    if (route.params?.categoryId) setSelectedHubId(route.params.categoryId);
  }, [route.params?.categoryId]);

  const loadHubs = useCallback(
    () => runHubs(() => listCategories()),
    [runHubs],
  );
  const loadGames = useCallback(
    () =>
      runGames(async () => {
        const data = await listGames({
          page: 1,
          limit: 50,
          categoryId: selectedHubId ?? undefined,
        });
        return { items: data.items };
      }),
    [runGames, selectedHubId],
  );

  useEffect(() => {
    void loadHubs();
  }, [loadHubs]);

  useEffect(() => {
    void loadGames();
  }, [loadGames]);

  const hubs = useMemo(() => hubsValue ?? [], [hubsValue]);
  const selectedHub = useMemo(
    () => hubs.find((h) => h.id === selectedHubId) ?? null,
    [hubs, selectedHubId],
  );

  useEffect(() => {
    const title = selectedHub?.name ?? route.params?.categoryName ?? null;
    navigation.setOptions({
      title: title
        ? `${i18n.t("tabs.games")} · ${title}`
        : i18n.t("tabs.games"),
    });
  }, [navigation, selectedHub?.name, route.params?.categoryName, i18n.lang]);

  const games = useMemo(() => gamesValue?.items ?? [], [gamesValue]);

  const gamesGroupedByHub = useMemo(() => {
    const grouped: Record<string, { hub: HubCategory | null; games: Game[] }> =
      {};
    games.forEach((g) => {
      const hubId =
        (g as any).category?.id ?? g.category?._id ?? "uncategorized";
      if (!grouped[hubId])
        grouped[hubId] = { hub: g.category ?? null, games: [] };
      grouped[hubId].games.push(g);
    });
    return Object.values(grouped);
  }, [games]);

  const filteredHubs = useMemo(() => {
    const q = hubQuery.trim().toLowerCase();
    if (!q) return hubs;
    return hubs.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q),
    );
  }, [hubs, hubQuery]);

  const nav = useNavigation<any>();
  const auth = useAuth();
  const { colors } = useAppTheme();
  const [boardMode, setBoardMode] = useState<"total" | "monthly">("total");

  const load = useCallback(
    () =>
      run(async () => {
        const categories = await listCategories();

        let leaderboard: LeaderboardResponse | null = null;
        try {
          leaderboard = await getLeaderboard({ limit: 10 });
        } catch {
          // Leaderboard is optional; categories should still load.
        }

        return { categories, leaderboard };
      }),
    [run],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const categories = value?.categories ?? [];
  const leaderboard = value?.leaderboard;

  const entries: LeaderboardEntry[] = leaderboard
    ? boardMode === "monthly"
      ? leaderboard.monthly
      : leaderboard.total
    : [];

  if ((hubsLoading && !hubsValue) || (gamesLoading && !gamesValue)) {
    return <LoadingView label={i18n.t("common.loading")} />;
  }

  if (hubsError && !hubsValue)
    return <ErrorView message={hubsError} onRetry={loadHubs} />;
  if (gamesError && !gamesValue)
    return <ErrorView message={gamesError} onRetry={loadGames} />;

  return (
    <TabSwipeContainer current="GamesTab">
      {/* ============================ */}
      {/*>> User Level show and XPs  <<*/}
      {/* ============================ */}
      {auth.isAuthenticated && auth.user ? (
        <XpSummaryCard
          variant="compact"
          level={auth.user.level}
          xpTotal={auth.user.xpTotal}
          xpMonthly={auth.user.xpMonthly}
        />
      ) : (
        <View
          style={[
            hubStyles.tipCard,
            {
              borderColor: colors.primaryBorder,
              backgroundColor: colors.primarySoft,
            },
          ]}
        >
          <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
          <View style={hubStyles.tipTextWrap}>
            <Text style={[hubStyles.tipTitle, { color: colors.text }]}>
              {i18n.t("hub.playEarnXp")}
            </Text>
            <Text style={[hubStyles.tipBody, { color: colors.textMuted }]}>
              {i18n.t("hub.playEarnXpBody")}
            </Text>
          </View>
        </View>
      )}
      <Screen>
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={hubStyles.list}
          onRefresh={load}
          refreshing={loading}
          ListHeaderComponent={
            <View style={hubStyles.headerWrap}>
              {leaderboard ? (
                <View
                  style={[
                    hubStyles.leaderboardCard,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                    },
                  ]}
                >
                  <View style={hubStyles.leaderboardHeaderRow}>
                    <View style={hubStyles.leaderboardTitleRow}>
                      <Ionicons
                        name="trophy-outline"
                        size={18}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          hubStyles.leaderboardTitle,
                          { color: colors.text },
                        ]}
                      >
                        {i18n.t("hub.topPlayers")}
                      </Text>
                    </View>

                    <View style={hubStyles.boardTabs}>
                      <Pressable
                        onPress={() => setBoardMode("total")}
                        style={({ pressed }) => [
                          hubStyles.tab,
                          {
                            borderColor: colors.border,
                            backgroundColor: colors.surface2,
                          },
                          boardMode === "total"
                            ? {
                                borderColor: colors.primaryBorder,
                                backgroundColor: colors.primarySoft,
                              }
                            : null,
                          pressed ? hubStyles.pressed : null,
                        ]}
                      >
                        <Text
                          style={[
                            hubStyles.tabText,
                            { color: colors.text },
                            boardMode === "total"
                              ? { color: colors.primary }
                              : null,
                          ]}
                        >
                          {i18n.t("hub.total")}
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setBoardMode("monthly")}
                        style={({ pressed }) => [
                          hubStyles.tab,
                          {
                            borderColor: colors.border,
                            backgroundColor: colors.surface2,
                          },
                          boardMode === "monthly"
                            ? {
                                borderColor: colors.primaryBorder,
                                backgroundColor: colors.primarySoft,
                              }
                            : null,
                          pressed ? hubStyles.pressed : null,
                        ]}
                      >
                        <Text
                          style={[
                            hubStyles.tabText,
                            { color: colors.text },
                            boardMode === "monthly"
                              ? { color: colors.primary }
                              : null,
                          ]}
                        >
                          {i18n.t("hub.monthly")}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  {boardMode === "monthly" ? (
                    <Text
                      style={[hubStyles.boardMeta, { color: colors.textMuted }]}
                    >
                      {i18n.t("hub.month")}: {leaderboard.monthKey}
                    </Text>
                  ) : null}

                  {entries.length ? (
                    <View style={hubStyles.boardList}>
                      {entries.map((p, i) => {
                        const rank = i + 1;
                        const xp =
                          boardMode === "monthly" ? p.xpMonthly : p.xpTotal;
                        return (
                          <View key={p.id} style={hubStyles.boardRow}>
                            <View
                              style={[
                                hubStyles.rankBadge,
                                {
                                  backgroundColor: colors.surface2,
                                  borderColor: colors.border,
                                },
                                rank === 1
                                  ? {
                                      backgroundColor: colors.warningSoft,
                                      borderColor: colors.warningBorder,
                                    }
                                  : null,
                                rank === 2
                                  ? {
                                      backgroundColor: colors.surface2,
                                      borderColor: colors.border,
                                    }
                                  : null,
                                rank === 3
                                  ? {
                                      backgroundColor: colors.warningSoft,
                                      borderColor: colors.warningBorder,
                                    }
                                  : null,
                              ]}
                            >
                              <Text
                                style={[
                                  hubStyles.rankText,
                                  { color: colors.text },
                                ]}
                              >
                                #{rank}
                              </Text>
                            </View>

                            <Text
                              style={[hubStyles.player, { color: colors.text }]}
                              numberOfLines={1}
                            >
                              {p.username}
                            </Text>

                            <View
                              style={[
                                hubStyles.levelPill,
                                {
                                  backgroundColor: colors.primarySoft,
                                  borderColor: colors.primaryBorder,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  hubStyles.levelPillText,
                                  { color: colors.primary },
                                ]}
                              >
                                Lv {p.level}
                              </Text>
                            </View>

                            <View
                              style={[
                                hubStyles.xpPill,
                                {
                                  backgroundColor: colors.warningSoft,
                                  borderColor: colors.warningBorder,
                                },
                              ]}
                            >
                              <Ionicons
                                name="flash-outline"
                                size={14}
                                color={colors.warning}
                              />
                              <Text
                                style={[
                                  hubStyles.xpPillText,
                                  { color: colors.warning },
                                ]}
                              >
                                {xp} XP
                              </Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  ) : (
                    <Text
                      style={[hubStyles.boardMeta, { color: colors.textMuted }]}
                    >
                      {i18n.t("hub.noPlayers")}
                    </Text>
                  )}
                </View>
              ) : null}

              <Text style={[hubStyles.sectionTitle, { color: colors.text }]}>
                {i18n.t("hub.categories")}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                // Switch to Games tab and filter by category.
                nav.getParent()?.navigate("GamesTab", {
                  screen: "GamesHome",
                  params: { categoryId: item.id, categoryName: item.name },
                });
              }}
              style={({ pressed }) => [
                hubStyles.card,
                { borderColor: colors.border, backgroundColor: colors.surface },
                pressed ? hubStyles.pressed : null,
              ]}
            >
              <View style={hubStyles.cardHeader}>
                <Text style={[hubStyles.name, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[hubStyles.slug, { color: colors.textMuted }]}>
                  {item.slug}
                </Text>
              </View>
              {item.description ? (
                <Text style={[hubStyles.desc, { color: colors.textMuted }]}>
                  {item.description}
                </Text>
              ) : null}
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={hubStyles.empty}>
              <Text style={[hubStyles.emptyTitle, { color: colors.text }]}>
                {i18n.t("hub.noCategories")}
              </Text>
              <Text style={[hubStyles.emptyBody, { color: colors.textMuted }]}>
                {i18n.t("hub.adminTipCategories")}
              </Text>
            </View>
          }
        />

        <View
          style={[
            gameStyles.hubsCard,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <Text style={[gameStyles.hubsTitle, { color: colors.text }]}>
            {i18n.t("games.chooseHub")}
          </Text>
          <View
            style={[
              gameStyles.searchBox,
              { borderColor: colors.border, backgroundColor: colors.surface2 },
              rtlRowStyle(),
            ]}
          >
            <Ionicons
              name="search-outline"
              size={18}
              color={colors.placeholder}
            />
            <TextInput
              value={hubQuery}
              onChangeText={setHubQuery}
              placeholder={i18n.t("games.searchHubs")}
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              style={[
                gameStyles.searchInput,
                { color: colors.text },
                rtlTextStyle(),
              ]}
              returnKeyType="search"
            />
          </View>

          <View style={[gameStyles.chips, rtlRowStyle()]}>
            <Pressable
              onPress={() => {
                setSelectedHubId(null);
                setHubQuery("");
              }}
              style={({ pressed }) => [
                gameStyles.chip,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface2,
                },
                !selectedHubId
                  ? {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.primaryBorder,
                    }
                  : null,
                pressed ? gameStyles.pressed : null,
              ]}
            >
              <Text
                style={[
                  gameStyles.chipText,
                  { color: colors.text },
                  !selectedHubId ? { color: colors.primary } : null,
                ]}
              >
                {i18n.t("games.all")}
              </Text>
            </Pressable>

            {filteredHubs.slice(0, 24).map((hub) => (
              <Pressable
                key={hub.id}
                onPress={() => {
                  setSelectedHubId(hub.id);
                  setHubQuery("");
                }}
                style={({ pressed }) => [
                  gameStyles.chip,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface2,
                  },
                  selectedHubId === hub.id
                    ? {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.primaryBorder,
                      }
                    : null,
                  pressed ? gameStyles.pressed : null,
                ]}
              >
                <Text
                  style={[
                    gameStyles.chipText,
                    { color: colors.text },
                    selectedHubId === hub.id ? { color: colors.primary } : null,
                  ]}
                >
                  {hub.name}
                </Text>
              </Pressable>
            ))}
          </View>

          {selectedHub ? (
            <Text style={[gameStyles.hubHint, { color: colors.textMuted }]}>
              {i18n.t("games.showingIn", { hub: selectedHub.name })}
            </Text>
          ) : (
            <Text style={[gameStyles.hubHint, { color: colors.textMuted }]}>
              {i18n.t("games.showingAll")}
            </Text>
          )}
        </View>

        <FlatList
          data={gamesGroupedByHub}
          keyExtractor={(item, idx) => `${item.hub?.id ?? "uncat"}-${idx}`}
          contentContainerStyle={gameStyles.list}
          onRefresh={async () => {
            await Promise.all([loadHubs(), loadGames()]);
          }}
          refreshing={gamesLoading || hubsLoading}
          renderItem={({ item }) => (
            <View
              style={[
                gameStyles.hubSection,
                { borderColor: colors.border, backgroundColor: colors.surface },
              ]}
            >
              <Text style={[gameStyles.hubHeader, { color: colors.text }]}>
                {item.hub?.name ?? i18n.t("games.all")}
              </Text>
              {item.games.map((game) => (
                <Pressable
                  key={game.id}
                  onPress={() =>
                    navigation.navigate("GameDetails", { gameId: game.id })
                  }
                  style={({ pressed }) => [
                    gameStyles.card,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surface2,
                    },
                    pressed ? gameStyles.pressed : null,
                  ]}
                >
                  <Text style={[gameStyles.title, { color: colors.text }]}>
                    {game.title}
                  </Text>
                  {game.description ? (
                    <Text
                      style={[gameStyles.desc, { color: colors.textMuted }]}
                    >
                      {game.description}
                    </Text>
                  ) : null}
                  <View style={gameStyles.metaRow}>
                    <Text
                      style={[gameStyles.meta, { color: colors.textMuted }]}
                    >
                      {game.category?.name ?? "Uncategorized"}
                    </Text>
                    <Text
                      style={[gameStyles.meta, { color: colors.textMuted }]}
                    >
                      {(game.maps?.length ?? 0) + " maps"}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
          ListEmptyComponent={
            <View style={gameStyles.empty}>
              <Text style={[gameStyles.emptyTitle, { color: colors.text }]}>
                {i18n.t("games.noGames")}
              </Text>
              <Text style={[gameStyles.emptyBody, { color: colors.textMuted }]}>
                {i18n.t("games.adminTipGames")}
              </Text>
            </View>
          }
        />
      </Screen>
    </TabSwipeContainer>
  );
}

const gameStyles = StyleSheet.create({
  hubSection: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  hubHeader: { fontSize: 16, fontWeight: "900" },
  hubsCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  hubsTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#F8FAFC",
  },
  searchInput: { flex: 1, fontWeight: "800", color: "#0F172A" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "white",
  },
  chipActive: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
  chipText: { fontWeight: "900", color: "#0F172A" },
  chipTextActive: { color: "#0B5FFF" },
  hubHint: { color: "#475569", fontWeight: "800" },
  hubHintStrong: { color: "#0B5FFF", fontWeight: "900" },

  list: { gap: 12, paddingTop: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 8,
  },
  pressed: { opacity: 0.95 },
  title: { fontSize: 16, fontWeight: "900" },
  desc: { color: "#333" },
  metaRow: { flexDirection: "row", justifyContent: "space-between" },
  meta: { color: "#666", fontWeight: "700" },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900" },
  emptyBody: { color: "#444" },
});
const hubStyles = StyleSheet.create({
  list: { gap: 12, paddingBottom: 24 },
  headerWrap: { gap: 12, paddingBottom: 6 },
  sectionTitle: { marginTop: 4, fontSize: 16, fontWeight: "900" },

  tipCard: {
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#EFF6FF",
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  tipTextWrap: { flex: 1, gap: 2 },
  tipTitle: { fontWeight: "900", color: "#0F172A" },
  tipBody: { color: "#1E3A8A", fontWeight: "700", lineHeight: 18 },

  leaderboardCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  leaderboardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  leaderboardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  leaderboardTitle: { fontSize: 16, fontWeight: "900" },

  boardTabs: { flexDirection: "row", gap: 10 },
  tab: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "white",
  },
  tabActive: { borderColor: "#0B5FFF", backgroundColor: "#EFF6FF" },
  tabText: { fontWeight: "900", color: "#111" },
  tabTextActive: { color: "#0B5FFF" },
  boardMeta: { color: "#475569", fontWeight: "700" },

  boardList: { gap: 8 },
  boardRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  rankBadge: {
    width: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  rankGold: { backgroundColor: "#FFFBEB", borderColor: "#FDE68A" },
  rankSilver: { backgroundColor: "#F8FAFC", borderColor: "#E2E8F0" },
  rankBronze: { backgroundColor: "#FFF7ED", borderColor: "#FED7AA" },
  rankText: { color: "#334155", fontWeight: "900" },
  rankTextTop: { color: "#0F172A" },
  player: { flex: 1, color: "#0F172A", fontWeight: "900" },
  levelPill: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#C7D2FE",
  },
  levelPillText: { fontWeight: "900", color: "#3730A3" },
  xpPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#FFFBEB",
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  xpPillText: { fontWeight: "900", color: "#92400E" },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
  },
  pressed: { opacity: 0.95 },
  cardHeader: { gap: 4 },
  name: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  slug: { color: "#64748B", fontWeight: "700" },
  desc: { marginTop: 10, color: "#334155", lineHeight: 20 },

  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
