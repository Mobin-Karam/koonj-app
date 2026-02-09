import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import {
  createCommunityEvent,
  deleteCommunityEvent,
  listCommunityEvents,
} from "../../api/communityEvents";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import type { CommunityEvent } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<CommunityStackParamList, "CommunityEvents">;

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString();
}

export function CommunityEventsScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const isAdmin = auth.isAuthenticated && auth.user?.role === "admin";
  const { communityId, communityName } = route.params;

  const { loading, error, value, setValue, run } = useAsync<{
    items: CommunityEvent[];
  }>();
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState(() => new Date().toISOString());
  const [endsAt, setEndsAt] = useState<string>("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: communityName ? `Events · ${communityName}` : "Events",
    });
  }, [navigation, communityName]);

  const load = useCallback(
    () =>
      run(async () => {
        const data = await listCommunityEvents(communityId, {
          page: 1,
          limit: 50,
        });
        return { items: data.items };
      }),
    [run, communityId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const items = useMemo(() => value?.items ?? [], [value]);

  if (loading && !value) return <LoadingView label="Loading events..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <Screen>
      {isAdmin ? (
        <View style={styles.adminCard}>
          <Pressable
            onPress={() => setShowCreate((v) => !v)}
            style={({ pressed }) => [
              styles.adminToggle,
              pressed ? styles.pressed : null,
            ]}
          >
            <View style={[styles.adminToggleLeft, rtlRowStyle()]}>
              <Ionicons name="calendar-outline" size={18} color="#0B5FFF" />
              <Text style={styles.adminTitle}>Admin</Text>
            </View>
            <Text style={styles.adminToggleText}>
              {showCreate ? "Hide" : "New Event"}
            </Text>
          </Pressable>

          {showCreate ? (
            <View style={styles.adminForm}>
              <TextField
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="Tournament Night"
              />
              <TextField
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="What’s happening?"
                multiline
                style={styles.multiline}
              />
              <TextField
                label="Starts At (ISO)"
                value={startsAt}
                onChangeText={setStartsAt}
                placeholder="2026-02-05T12:00:00.000Z"
                autoCapitalize="none"
              />
              <TextField
                label="Ends At (ISO, optional)"
                value={endsAt}
                onChangeText={setEndsAt}
                placeholder=""
                autoCapitalize="none"
              />
              <TextField
                label="Location (optional)"
                value={location}
                onChangeText={setLocation}
                placeholder="Online / City / Link"
              />

              {formError ? <Text style={styles.error}>{formError}</Text> : null}

              <Button
                label={saving ? "Creating..." : "Create Event"}
                disabled={
                  saving ||
                  title.trim().length < 2 ||
                  startsAt.trim().length < 10
                }
                onPress={async () => {
                  setSaving(true);
                  setFormError(null);
                  try {
                    const created = await createCommunityEvent(communityId, {
                      title: title.trim(),
                      description: description.trim() || undefined,
                      startsAt: startsAt.trim(),
                      endsAt: endsAt.trim() ? endsAt.trim() : null,
                      location: location.trim() || undefined,
                    });
                    setTitle("");
                    setDescription("");
                    setEndsAt("");
                    setLocation("");
                    setShowCreate(false);
                    setValue((prev) => ({
                      items: [created, ...(prev?.items ?? [])],
                    }));
                  } catch (e: any) {
                    setFormError(e?.message ?? "Failed to create event");
                  } finally {
                    setSaving(false);
                  }
                }}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={(e) => e.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={[styles.cardTop, rtlRowStyle()]}>
              <Text
                style={[styles.cardTitle, rtlTextStyle()]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              {item.cancelled ? (
                <Text style={styles.cancelled}>Cancelled</Text>
              ) : null}
            </View>

            <View style={[styles.metaRow, rtlRowStyle()]}>
              <View style={[styles.metaItem, rtlRowStyle()]}>
                <Ionicons name="time-outline" size={14} color="#64748B" />
                <Text style={styles.metaText}>{formatWhen(item.startsAt)}</Text>
              </View>
              {item.location ? (
                <View style={[styles.metaItem, rtlRowStyle()]}>
                  <Ionicons name="location-outline" size={14} color="#64748B" />
                  <Text style={styles.metaText} numberOfLines={1}>
                    {item.location}
                  </Text>
                </View>
              ) : null}
            </View>

            {item.description ? (
              <Text style={[styles.desc, rtlTextStyle()]} numberOfLines={4}>
                {item.description}
              </Text>
            ) : null}

            {isAdmin ? (
              <Button
                label="Delete"
                variant="danger"
                onPress={async () => {
                  try {
                    await deleteCommunityEvent(communityId, item.id);
                    setValue((prev) => ({
                      items: (prev?.items ?? []).filter(
                        (x) => x.id !== item.id,
                      ),
                    }));
                  } catch {
                    // ignore
                  }
                }}
              />
            ) : null}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No events yet</Text>
            <Text style={styles.emptyBody}>
              {isAdmin ? "Create the first event above." : "Check back soon."}
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  adminCard: {
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EFF6FF",
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  adminToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  adminToggleLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  adminTitle: { fontWeight: "900", color: "#0B5FFF" },
  adminToggleText: { fontWeight: "900", color: "#0B5FFF" },
  adminForm: { gap: 10 },
  multiline: { minHeight: 84, textAlignVertical: "top" },
  error: { marginTop: 10, color: "#B42318", fontWeight: "800" },

  list: { gap: 12, paddingTop: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitle: { flex: 1, fontSize: 16, fontWeight: "900", color: "#0F172A" },
  cancelled: { fontWeight: "900", color: "#B42318" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { color: "#64748B", fontWeight: "900" },
  desc: { color: "#334155", fontWeight: "700", lineHeight: 20 },

  pressed: { opacity: 0.95 },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900", color: "#0F172A" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
