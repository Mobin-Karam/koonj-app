import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { listCategories } from "../api/hubs";
import { getLeaderboard } from "../api/leaderboard";
import { ErrorView } from "../components/ErrorView";
import { LoadingView } from "../components/LoadingView";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { XpSummaryCard } from "../components/XpSummaryCard";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/LanguageContext";
import { useAsync } from "../hooks/useAsync";
import type {
  HubCategory,
  LeaderboardEntry,
  LeaderboardResponse,
} from "../types/api";
import { useAppTheme } from "../ui/theme";

export function HubScreen() {
  const nav = useNavigation<any>();
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const { loading, error, value, run } = useAsync<{
    categories: HubCategory[];
    leaderboard: LeaderboardResponse | null;
  }>();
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

  if (loading && !value)
    return <LoadingView label={i18n.t("common.loading")} />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  const categories = value?.categories ?? [];
  const leaderboard = value?.leaderboard;

  const entries: LeaderboardEntry[] = leaderboard
    ? boardMode === "monthly"
      ? leaderboard.monthly
      : leaderboard.total
    : [];

  return (
    <TabSwipeContainer current="HubTab">
      <Screen showProfileButton>
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          onRefresh={load}
          refreshing={loading}
          ListHeaderComponent={
            <View style={styles.headerWrap}>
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
                    styles.tipCard,
                    {
                      borderColor: colors.primaryBorder,
                      backgroundColor: colors.primarySoft,
                    },
                  ]}
                >
                  <Ionicons
                    name="sparkles-outline"
                    size={18}
                    color={colors.primary}
                  />
                  <View style={styles.tipTextWrap}>
                    <Text style={[styles.tipTitle, { color: colors.text }]}>
                      {i18n.t("hub.playEarnXp")}
                    </Text>
                    <Text style={[styles.tipBody, { color: colors.textMuted }]}>
                      {i18n.t("hub.playEarnXpBody")}
                    </Text>
                  </View>
                </View>
              )}

              {leaderboard ? (
                <View
                  style={[
                    styles.leaderboardCard,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                    },
                  ]}
                >
                  <View style={styles.leaderboardHeaderRow}>
                    <View style={styles.leaderboardTitleRow}>
                      <Ionicons
                        name="trophy-outline"
                        size={18}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.leaderboardTitle,
                          { color: colors.text },
                        ]}
                      >
                        {i18n.t("hub.topPlayers")}
                      </Text>
                    </View>

                    <View style={styles.boardTabs}>
                      <Pressable
                        onPress={() => setBoardMode("total")}
                        style={({ pressed }) => [
                          styles.tab,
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
                          pressed ? styles.pressed : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.tabText,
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
                          styles.tab,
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
                          pressed ? styles.pressed : null,
                        ]}
                      >
                        <Text
                          style={[
                            styles.tabText,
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
                      style={[styles.boardMeta, { color: colors.textMuted }]}
                    >
                      {i18n.t("hub.month")}: {leaderboard.monthKey}
                    </Text>
                  ) : null}

                  {entries.length ? (
                    <View style={styles.boardList}>
                      {entries.map((p, i) => {
                        const rank = i + 1;
                        const xp =
                          boardMode === "monthly" ? p.xpMonthly : p.xpTotal;
                        return (
                          <View key={p.id} style={styles.boardRow}>
                            <View
                              style={[
                                styles.rankBadge,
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
                                  styles.rankText,
                                  { color: colors.text },
                                ]}
                              >
                                #{rank}
                              </Text>
                            </View>

                            <Text
                              style={[styles.player, { color: colors.text }]}
                              numberOfLines={1}
                            >
                              {p.username}
                            </Text>

                            <View
                              style={[
                                styles.levelPill,
                                {
                                  backgroundColor: colors.primarySoft,
                                  borderColor: colors.primaryBorder,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.levelPillText,
                                  { color: colors.primary },
                                ]}
                              >
                                Lv {p.level}
                              </Text>
                            </View>

                            <View
                              style={[
                                styles.xpPill,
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
                                  styles.xpPillText,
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
                      style={[styles.boardMeta, { color: colors.textMuted }]}
                    >
                      {i18n.t("hub.noPlayers")}
                    </Text>
                  )}
                </View>
              ) : null}

              <Text style={[styles.sectionTitle, { color: colors.text }]}>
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
                styles.card,
                { borderColor: colors.border, backgroundColor: colors.surface },
                pressed ? styles.pressed : null,
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.name, { color: colors.text }]}>
                  {item.name}
                </Text>
                <Text style={[styles.slug, { color: colors.textMuted }]}>
                  {item.slug}
                </Text>
              </View>
              {item.description ? (
                <Text style={[styles.desc, { color: colors.textMuted }]}>
                  {item.description}
                </Text>
              ) : null}
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {i18n.t("hub.noCategories")}
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
                {i18n.t("hub.adminTipCategories")}
              </Text>
            </View>
          }
        />
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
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
