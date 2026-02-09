import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { createGame, deleteGame, listGames } from "../../api/games";
import { listCategories } from "../../api/hubs";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { Game, HubCategory } from "../../types/api";

export function AdminGamesScreen() {
  const auth = useAuth();
  const {
    loading: gamesLoading,
    error: gamesError,
    value: gamesValue,
    setValue: setGamesValue,
    run: runGames,
  } = useAsync<Game[]>();
  const {
    loading: categoriesLoading,
    error: categoriesError,
    value: categoriesValue,
    run: runCategories,
  } = useAsync<HubCategory[]>();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [mapsJson, setMapsJson] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    await Promise.all([
      runCategories(() => listCategories()),
      runGames(async () => {
        const data = await listGames({ page: 1, limit: 50 });
        return data.items;
      }),
    ]);
  }, [runCategories, runGames]);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = useMemo(() => categoriesValue ?? [], [categoriesValue]);
  const games = useMemo(() => gamesValue ?? [], [gamesValue]);

  if (!auth.isAuthenticated || auth.user?.role !== "admin") {
    return (
      <Screen>
        <Text style={styles.note}>Admin access required.</Text>
      </Screen>
    );
  }

  if (
    (categoriesLoading && !categoriesValue) ||
    (gamesLoading && !gamesValue)
  ) {
    return <LoadingView label="Loading…" />;
  }

  if (categoriesError && !categoriesValue)
    return <ErrorView message={categoriesError} onRetry={load} />;
  if (gamesError && !gamesValue)
    return <ErrorView message={gamesError} onRetry={load} />;

  return (
    <Screen>
      <Text style={styles.sectionTitle}>Create Game</Text>

      <TextField
        label="Title"
        value={title}
        onChangeText={setTitle}
        placeholder="Treasure Hunt"
      />
      <TextField
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Short description…"
        multiline
        style={styles.multiline}
      />

      <Text style={styles.fieldLabel}>Category</Text>
      <View style={styles.pills}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setCategoryId(c.id)}
            style={({ pressed }) => [
              styles.pill,
              categoryId === c.id ? styles.pillActive : null,
              pressed ? styles.pillPressed : null,
            ]}
          >
            <Text
              style={[
                styles.pillText,
                categoryId === c.id ? styles.pillTextActive : null,
              ]}
            >
              {c.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.fieldLabel}>Maps JSON (optional)</Text>
      <TextInput
        value={mapsJson}
        onChangeText={setMapsJson}
        placeholder='Example: [{"name":"Map 1","order":0,"steps":[{"title":"Step 1","instruction":"Clue text…","order":0,"answer":"gold"}]}]'
        placeholderTextColor="#8A8A8A"
        style={styles.jsonInput}
        multiline
        autoCapitalize="none"
        scrollEnabled
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        label={saving ? "Creating…" : "Create Game"}
        disabled={saving || title.trim().length < 1 || !categoryId}
        onPress={async () => {
          setSaving(true);
          setError(null);
          try {
            let maps: any[] | undefined;
            const raw = mapsJson.trim();
            if (raw) {
              maps = JSON.parse(raw);
              if (!Array.isArray(maps))
                throw new Error("Maps JSON must be an array");
            }

            const game = await createGame({
              title: title.trim(),
              description: description.trim() || undefined,
              categoryId: categoryId!,
              maps,
            });

            setTitle("");
            setDescription("");
            setMapsJson("");
            setGamesValue([game, ...games]);
          } catch (e: any) {
            setError(e?.message ?? "Failed to create game");
          } finally {
            setSaving(false);
          }
        }}
      />

      <Text style={styles.sectionTitle}>Existing Games</Text>
      <FlatList
        data={games}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={load}
        refreshing={gamesLoading || categoriesLoading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.title}</Text>
            {item.description ? (
              <Text style={styles.desc}>{item.description}</Text>
            ) : null}
            <View style={styles.row}>
              <Text style={styles.meta}>
                {item.category?.name ?? "Uncategorized"}
              </Text>
              <Text style={styles.meta}>
                {(item.maps?.length ?? 0) + " maps"}
              </Text>
            </View>
            <Button
              label="Delete"
              variant="danger"
              onPress={async () => {
                try {
                  await deleteGame(item.id);
                  setGamesValue(games.filter((g) => g.id !== item.id));
                } catch (e: any) {
                  setError(e?.message ?? "Failed to delete game");
                }
              }}
            />
          </View>
        )}
        ListEmptyComponent={<Text style={styles.note}>No games yet.</Text>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "900",
  },
  multiline: { minHeight: 84, textAlignVertical: "top" },
  fieldLabel: { marginTop: 12, marginBottom: 8, fontWeight: "900" },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  pill: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "white",
  },
  pillActive: { borderColor: "#0B5FFF", backgroundColor: "#EFF6FF" },
  pillPressed: { opacity: 0.8 },
  pillText: { fontWeight: "800", color: "#111" },
  pillTextActive: { color: "#0B5FFF" },
  jsonInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 50,
    maxHeight: 50,
    textAlignVertical: "top",
  },
  error: { marginVertical: 10, color: "#D92D20", fontWeight: "700" },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 8,
  },
  name: { fontSize: 16, fontWeight: "900" },
  desc: { color: "#333" },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  meta: { color: "#666", fontWeight: "700" },
  note: { color: "#444", fontWeight: "700" },
});
