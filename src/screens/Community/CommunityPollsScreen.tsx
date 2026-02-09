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
  clearCommunityPollVote,
  createCommunityPoll,
  listCommunityPolls,
  voteCommunityPoll,
} from "../../api/communityPolls";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import type { CommunityPoll } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<CommunityStackParamList, "CommunityPolls">;

export function CommunityPollsScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const isAdmin = auth.isAuthenticated && auth.user?.role === "admin";
  const { communityId, communityName } = route.params;

  const { loading, error, value, setValue, run } = useAsync<{
    items: CommunityPoll[];
  }>();
  const [showCreate, setShowCreate] = useState(false);

  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [closesAt, setClosesAt] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({
      title: communityName ? `Polls · ${communityName}` : "Polls",
    });
  }, [navigation, communityName]);

  const load = useCallback(
    () =>
      run(async () => {
        const data = await listCommunityPolls(communityId, {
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

  if (loading && !value) return <LoadingView label="Loading polls..." />;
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
              <Ionicons name="stats-chart-outline" size={18} color="#0B5FFF" />
              <Text style={styles.adminTitle}>Admin</Text>
            </View>
            <Text style={styles.adminToggleText}>
              {showCreate ? "Hide" : "New Poll"}
            </Text>
          </Pressable>

          {showCreate ? (
            <View style={styles.adminForm}>
              <TextField
                label="Question"
                value={question}
                onChangeText={setQuestion}
                placeholder="Which map should we add next?"
              />
              <TextField
                label="Options (comma-separated)"
                value={optionsText}
                onChangeText={setOptionsText}
                placeholder="Map 2, Desert, Space"
              />
              <TextField
                label="Closes At (ISO, optional)"
                value={closesAt}
                onChangeText={setClosesAt}
                placeholder="2026-02-10T00:00:00.000Z"
                autoCapitalize="none"
              />

              {formError ? <Text style={styles.error}>{formError}</Text> : null}

              <Button
                label={saving ? "Creating..." : "Create Poll"}
                disabled={
                  saving ||
                  question.trim().length < 2 ||
                  optionsText.trim().length < 1
                }
                onPress={async () => {
                  setSaving(true);
                  setFormError(null);
                  try {
                    const options = optionsText
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean);
                    const created = await createCommunityPoll(communityId, {
                      question: question.trim(),
                      options,
                      closesAt: closesAt.trim() ? closesAt.trim() : null,
                    });
                    setQuestion("");
                    setOptionsText("");
                    setClosesAt("");
                    setShowCreate(false);
                    setValue((prev) => ({
                      items: [created, ...(prev?.items ?? [])],
                    }));
                  } catch (e: any) {
                    setFormError(e?.message ?? "Failed to create poll");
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
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        refreshing={loading}
        onRefresh={load}
        renderItem={({ item }) => (
          <PollCard
            poll={item}
            canVote={auth.isAuthenticated}
            onVote={async (idx) => {
              try {
                const updated = await voteCommunityPoll(
                  communityId,
                  item.id,
                  idx,
                );
                setValue((prev) => ({
                  items: (prev?.items ?? []).map((p) =>
                    p.id === item.id ? { ...p, ...updated } : p,
                  ),
                }));
              } catch {
                // ignore
              }
            }}
            onClear={async () => {
              try {
                const updated = await clearCommunityPollVote(
                  communityId,
                  item.id,
                );
                setValue((prev) => ({
                  items: (prev?.items ?? []).map((p) =>
                    p.id === item.id ? { ...p, ...updated } : p,
                  ),
                }));
              } catch {
                // ignore
              }
            }}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No polls yet</Text>
            <Text style={styles.emptyBody}>
              {isAdmin ? "Create the first poll above." : "Check back soon."}
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

function PollCard({
  poll,
  canVote,
  onVote,
  onClear,
}: {
  poll: CommunityPoll;
  canVote: boolean;
  onVote: (optionIndex: number) => void | Promise<void>;
  onClear: () => void | Promise<void>;
}) {
  const my = typeof poll.myVote === "number" ? poll.myVote : null;
  const total = typeof poll.totalVotes === "number" ? poll.totalVotes : 0;

  return (
    <View style={styles.card}>
      <Text style={[styles.question, rtlTextStyle()]}>{poll.question}</Text>

      <View style={styles.options}>
        {poll.options.map((opt, i) => {
          const selected = my === i;
          const pct = total > 0 ? Math.round((opt.voteCount / total) * 100) : 0;
          return (
            <Pressable
              key={i}
              disabled={!canVote}
              onPress={() => onVote(i)}
              style={({ pressed }) => [
                styles.option,
                selected ? styles.optionSelected : null,
                pressed ? styles.pressed : null,
              ]}
            >
              <View style={[styles.optionRow, rtlRowStyle()]}>
                <Text style={[styles.optionText, rtlTextStyle()]}>
                  {opt.text}
                </Text>
                <View style={[styles.optionMeta, rtlRowStyle()]}>
                  <Text style={styles.optionCount}>{opt.voteCount}</Text>
                  <Text style={styles.optionPct}>{pct}%</Text>
                </View>
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${pct}%` }]} />
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.footerRow, rtlRowStyle()]}>
        <View style={[styles.footerMeta, rtlRowStyle()]}>
          <Ionicons name="people-outline" size={14} color="#64748B" />
          <Text style={styles.footerText}>{total} votes</Text>
        </View>

        {canVote && my !== null ? (
          <Button label="Clear vote" variant="secondary" onPress={onClear} />
        ) : (
          <Text style={styles.footerHint}>
            {canVote ? "Tap an option to vote" : "Login to vote"}
          </Text>
        )}
      </View>
    </View>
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
  error: { marginTop: 10, color: "#B42318", fontWeight: "800" },
  pressed: { opacity: 0.95 },

  list: { gap: 12, paddingTop: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 12,
  },
  question: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  options: { gap: 10 },
  option: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#F8FAFC",
    gap: 8,
  },
  optionSelected: { borderColor: "#0B5FFF", backgroundColor: "#EFF6FF" },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  optionText: { flex: 1, fontWeight: "900", color: "#0F172A" },
  optionMeta: { flexDirection: "row", alignItems: "center", gap: 10 },
  optionCount: { fontWeight: "900", color: "#0F172A" },
  optionPct: { fontWeight: "900", color: "#64748B" },
  barTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
  barFill: { height: 8, borderRadius: 99, backgroundColor: "#0B5FFF" },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  footerMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  footerText: { color: "#64748B", fontWeight: "900" },
  footerHint: { color: "#64748B", fontWeight: "900" },

  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900", color: "#0F172A" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
