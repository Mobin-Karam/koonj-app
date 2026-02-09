import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import { createCategory, deleteCategory, listCategories } from "../../api/hubs";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { HubCategory } from "../../types/api";

export function AdminCategoriesScreen() {
  const auth = useAuth();
  const { loading, error, value, setValue, run } = useAsync<HubCategory[]>();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState("0");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(() => run(() => listCategories()), [run]);

  useEffect(() => {
    void load();
  }, [load]);

  const categories = useMemo(() => value ?? [], [value]);

  if (!auth.isAuthenticated || auth.user?.role !== "admin") {
    return (
      <Screen>
        <Text style={styles.note}>Admin access required.</Text>
      </Screen>
    );
  }

  if (loading && !value) return <LoadingView label="Loading categories…" />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <Screen>
      <Text style={styles.sectionTitle}>Create Category</Text>

      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Adventure"
      />
      <TextField
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Short description…"
        multiline
        style={styles.multiline}
      />
      <TextField
        label="Order"
        value={order}
        onChangeText={setOrder}
        keyboardType="number-pad"
        placeholder="0"
      />

      {formError ? <Text style={styles.error}>{formError}</Text> : null}

      <Button
        label={saving ? "Creating…" : "Create"}
        disabled={saving || name.trim().length < 2}
        onPress={async () => {
          setSaving(true);
          setFormError(null);
          try {
            const created = await createCategory({
              name: name.trim(),
              description: description.trim() || undefined,
              order: Number(order) || 0,
            });
            setName("");
            setDescription("");
            setOrder("0");
            setValue([created, ...categories]);
          } catch (e: any) {
            setFormError(e?.message ?? "Failed to create category");
          } finally {
            setSaving(false);
          }
        }}
      />

      <Text style={styles.sectionTitle}>Existing Categories</Text>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={load}
        refreshing={loading}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.slug}>{item.slug}</Text>
            {item.description ? (
              <Text style={styles.desc}>{item.description}</Text>
            ) : null}
            <View style={styles.row}>
              <Text style={styles.meta}>Order: {item.order ?? 0}</Text>
              <Button
                label="Delete"
                variant="danger"
                onPress={async () => {
                  try {
                    await deleteCategory(item.id);
                    setValue(categories.filter((c) => c.id !== item.id));
                  } catch (e: any) {
                    setFormError(e?.message ?? "Failed to delete category");
                  }
                }}
              />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.note}>No categories yet.</Text>}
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
  error: { marginVertical: 10, color: "#D92D20", fontWeight: "700" },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 6,
  },
  name: { fontSize: 16, fontWeight: "900" },
  slug: { color: "#666", fontWeight: "700" },
  desc: { color: "#333" },
  row: {
    marginTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  meta: { color: "#444", fontWeight: "700" },
  note: { color: "#444", fontWeight: "700" },
});
