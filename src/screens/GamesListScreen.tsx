import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { listGames } from "../api/games";
import { listCategories } from "../api/hubs";
import { ErrorView } from "../components/ErrorView";
import { LoadingView } from "../components/LoadingView";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { useAsync } from "../hooks/useAsync";
import type { GamesStackParamList } from "../navigation/types";
import type { Game, HubCategory } from "../types/api";
import { useI18n } from "../context/LanguageContext";
import { rtlRowStyle, rtlTextStyle } from "../ui/rtl";
import { useAppTheme } from "../ui/theme";

type Props = NativeStackScreenProps<GamesStackParamList, "GamesHome">;

export function GamesListScreen({ navigation, route }: Props) {
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const { loading: gamesLoading, error: gamesError, value: gamesValue, run: runGames } = useAsync<{ items: Game[] }>();
  const {
    loading: hubsLoading,
    error: hubsError,
    value: hubsValue,
    run: runHubs
  } = useAsync<HubCategory[]>();

  const [selectedHubId, setSelectedHubId] = useState<string | null>(route.params?.categoryId ?? null);
  const [hubQuery, setHubQuery] = useState("");

  useEffect(() => {
    if (route.params?.categoryId) setSelectedHubId(route.params.categoryId);
  }, [route.params?.categoryId]);

  const loadHubs = useCallback(() => runHubs(() => listCategories()), [runHubs]);
  const loadGames = useCallback(
    () =>
      runGames(async () => {
        const data = await listGames({ page: 1, limit: 50, categoryId: selectedHubId ?? undefined });
        return { items: data.items };
      }),
    [runGames, selectedHubId]
  );

  useEffect(() => {
    void loadHubs();
  }, [loadHubs]);

  useEffect(() => {
    void loadGames();
  }, [loadGames]);

  const hubs = useMemo(() => hubsValue ?? [], [hubsValue]);
  const selectedHub = useMemo(() => hubs.find((h) => h.id === selectedHubId) ?? null, [hubs, selectedHubId]);

  useEffect(() => {
    const title =
      selectedHub?.name ?? route.params?.categoryName ?? null;
    navigation.setOptions({
      title: title ? `${i18n.t("tabs.games")} · ${title}` : i18n.t("tabs.games")
    });
  }, [navigation, selectedHub?.name, route.params?.categoryName, i18n.lang]);

  const games = useMemo(() => gamesValue?.items ?? [], [gamesValue]);

  const gamesGroupedByHub = useMemo(() => {
    const grouped: Record<string, { hub: HubCategory | null; games: Game[] }> = {};
    games.forEach((g) => {
      const hubId = (g as any).category?.id ?? g.category?._id ?? "uncategorized";
      if (!grouped[hubId]) grouped[hubId] = { hub: g.category ?? null, games: [] };
      grouped[hubId].games.push(g);
    });
    return Object.values(grouped);
  }, [games]);

  const filteredHubs = useMemo(() => {
    const q = hubQuery.trim().toLowerCase();
    if (!q) return hubs;
    return hubs.filter((c) => c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
  }, [hubs, hubQuery]);

  if ((hubsLoading && !hubsValue) || (gamesLoading && !gamesValue)) {
    return <LoadingView label={i18n.t("common.loading")} />;
  }

  if (hubsError && !hubsValue) return <ErrorView message={hubsError} onRetry={loadHubs} />;
  if (gamesError && !gamesValue) return <ErrorView message={gamesError} onRetry={loadGames} />;

  return (
    <TabSwipeContainer current="GamesTab">
      <Screen showProfileButton>
      <View style={[styles.hubsCard, { borderColor: colors.border, backgroundColor: colors.surface }]}>
        <Text style={[styles.hubsTitle, { color: colors.text }]}>{i18n.t("games.chooseHub")}</Text>
        <View style={[styles.searchBox, { borderColor: colors.border, backgroundColor: colors.surface2 }, rtlRowStyle()]}>
          <Ionicons name="search-outline" size={18} color={colors.placeholder} />
          <TextInput
            value={hubQuery}
            onChangeText={setHubQuery}
            placeholder={i18n.t("games.searchHubs")}
            placeholderTextColor={colors.placeholder}
            autoCapitalize="none"
            style={[styles.searchInput, { color: colors.text }, rtlTextStyle()]}
            returnKeyType="search"
          />
        </View>

        <View style={[styles.chips, rtlRowStyle()]}>
          <Pressable
            onPress={() => {
              setSelectedHubId(null);
              setHubQuery("");
            }}
            style={({ pressed }) => [
              styles.chip,
              { borderColor: colors.border, backgroundColor: colors.surface2 },
              !selectedHubId ? { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder } : null,
              pressed ? styles.pressed : null
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: colors.text },
                !selectedHubId ? { color: colors.primary } : null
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
                styles.chip,
                { borderColor: colors.border, backgroundColor: colors.surface2 },
                selectedHubId === hub.id
                  ? { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }
                  : null,
                pressed ? styles.pressed : null
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: colors.text },
                  selectedHubId === hub.id ? { color: colors.primary } : null
                ]}
              >
                {hub.name}
              </Text>
            </Pressable>
          ))}
        </View>

        {selectedHub ? (
          <Text style={[styles.hubHint, { color: colors.textMuted }]}>
            {i18n.t("games.showingIn", { hub: selectedHub.name })}
          </Text>
        ) : (
          <Text style={[styles.hubHint, { color: colors.textMuted }]}>{i18n.t("games.showingAll")}</Text>
        )}
      </View>

      <FlatList
        data={gamesGroupedByHub}
        keyExtractor={(item, idx) => `${item.hub?.id ?? "uncat"}-${idx}`}
        contentContainerStyle={styles.list}
        onRefresh={async () => {
          await Promise.all([loadHubs(), loadGames()]);
        }}
        refreshing={gamesLoading || hubsLoading}
        renderItem={({ item }) => (
          <View style={[styles.hubSection, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <Text style={[styles.hubHeader, { color: colors.text }]}>
              {item.hub?.name ?? i18n.t("games.all")}
            </Text>
            {item.games.map((game) => (
              <Pressable
                key={game.id}
                onPress={() => navigation.navigate("GameDetails", { gameId: game.id })}
                style={({ pressed }) => [
                  styles.card,
                  { borderColor: colors.border, backgroundColor: colors.surface2 },
                  pressed ? styles.pressed : null
                ]}
              >
                <Text style={[styles.title, { color: colors.text }]}>{game.title}</Text>
                {game.description ? <Text style={[styles.desc, { color: colors.textMuted }]}>{game.description}</Text> : null}
                <View style={styles.metaRow}>
                  <Text style={[styles.meta, { color: colors.textMuted }]}>{game.category?.name ?? "Uncategorized"}</Text>
                  <Text style={[styles.meta, { color: colors.textMuted }]}>{(game.maps?.length ?? 0) + " maps"}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>{i18n.t("games.noGames")}</Text>
            <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
              {i18n.t("games.adminTipGames")}
            </Text>
          </View>
        }
      />
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  hubSection: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 12,
    gap: 8
  },
  hubHeader: { fontSize: 16, fontWeight: "900" },
  hubsCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10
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
    backgroundColor: "#F8FAFC"
  },
  searchInput: { flex: 1, fontWeight: "800", color: "#0F172A" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  chip: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "white"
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
    gap: 8
  },
  pressed: { opacity: 0.95 },
  title: { fontSize: 16, fontWeight: "900" },
  desc: { color: "#333" },
  metaRow: { flexDirection: "row", justifyContent: "space-between" },
  meta: { color: "#666", fontWeight: "700" },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900" },
  emptyBody: { color: "#444" }
});
