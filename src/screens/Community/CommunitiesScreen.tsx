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

import {
  createCommunity,
  followCommunity,
  listCommunities,
  unfollowCommunity,
} from "../../api/communities";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TabSwipeContainer } from "../../components/TabSwipeContainer";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import type { CommunityGroup } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<CommunityStackParamList, "CommunityHome">;

export function CommunitiesScreen({ navigation }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const isAdmin = auth.isAuthenticated && auth.user?.role === "admin";

  const { loading, error, value, setValue, run } = useAsync<{
    items: CommunityGroup[];
    query?: string;
  }>();
  const [q, setQ] = useState("");

  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const load = useCallback(
    (query?: string) =>
      run(async () => {
        const data = await listCommunities({
          q: query || undefined,
          page: 1,
          limit: 50,
        });
        return { items: data.items, query };
      }),
    [run],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const items = useMemo(() => value?.items ?? [], [value]);

  if (loading && !value) return <LoadingView label="Loading communities..." />;
  if (error && !value)
    return <ErrorView message={error} onRetry={() => void load()} />;

  return (
    <TabSwipeContainer current="CommunityTab">
      <Screen>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("community.title")}
        </Text>
        <Text style={[styles.note, { color: colors.textMuted }]}>
          {i18n.t("community.subtitle")}
        </Text>

        <View style={[styles.searchRow, rtlRowStyle()]}>
          <View
            style={[
              styles.searchBox,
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
              value={q}
              onChangeText={setQ}
              placeholder={i18n.t("community.searchPlaceholder")}
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              style={[
                styles.searchInput,
                { color: colors.text },
                rtlTextStyle(),
              ]}
              onSubmitEditing={() => void load(q.trim())}
              returnKeyType="search"
            />
          </View>
          <Button
            label={loading ? "..." : i18n.t("common.search")}
            onPress={() => void load(q.trim())}
            disabled={loading}
          />
        </View>

        {isAdmin ? (
          <View
            style={[
              styles.adminCard,
              {
                borderColor: colors.primaryBorder,
                backgroundColor: colors.primarySoft,
              },
            ]}
          >
            <Pressable
              onPress={() => setShowCreate((v) => !v)}
              style={({ pressed }) => [
                styles.adminToggle,
                pressed ? styles.pressed : null,
              ]}
            >
              <View style={[styles.adminToggleLeft, rtlRowStyle()]}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.adminTitle, { color: colors.primary }]}>
                  Admin
                </Text>
              </View>
              <Text style={[styles.adminToggleText, { color: colors.primary }]}>
                {showCreate ? "Hide" : "New Community"}
              </Text>
            </Pressable>

            {showCreate ? (
              <View style={styles.adminForm}>
                <TextField
                  label="Name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Treasure Hunters"
                />
                <TextField
                  label="Description"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="What is this community about?"
                  multiline
                  style={styles.multiline}
                />
                {formError ? (
                  <Text style={styles.error}>{formError}</Text>
                ) : null}
                <Button
                  label={saving ? "Creating..." : "Create"}
                  disabled={saving || name.trim().length < 2}
                  onPress={async () => {
                    setSaving(true);
                    setFormError(null);
                    try {
                      const created = await createCommunity({
                        name: name.trim(),
                        description: description.trim() || undefined,
                      });
                      setName("");
                      setDescription("");
                      setShowCreate(false);
                      setValue((prev) => ({
                        items: [created, ...(prev?.items ?? [])],
                      }));
                    } catch (e: any) {
                      setFormError(e?.message ?? "Failed to create community");
                    } finally {
                      setSaving(false);
                    }
                  }}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("community.available")}
        </Text>

        <FlatList
          data={items}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          onRefresh={() => load(value?.query)}
          refreshing={loading}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const isFollowing = Boolean(item.isFollowing);
            const followerCount =
              typeof item.followerCount === "number" ? item.followerCount : 0;
            const postCount =
              typeof item.postCount === "number" ? item.postCount : 0;

            return (
              <Pressable
                onPress={() =>
                  navigation.navigate("CommunityPage", { communityId: item.id })
                }
                style={({ pressed }) => [
                  styles.card,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.surface,
                  },
                  pressed ? styles.pressed : null,
                ]}
              >
                <View style={[styles.cardTop, rtlRowStyle()]}>
                  <View style={styles.cardMain}>
                    <Text
                      style={[
                        styles.name,
                        { color: colors.text },
                        rtlTextStyle(),
                      ]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    {item.description ? (
                      <Text
                        style={[
                          styles.desc,
                          { color: colors.textMuted },
                          rtlTextStyle(),
                        ]}
                        numberOfLines={2}
                      >
                        {item.description}
                      </Text>
                    ) : null}
                  </View>

                  <Pressable
                    onPress={async (e) => {
                      e.stopPropagation();
                      if (!auth.isAuthenticated) {
                        setFormError(i18n.t("community.loginToFollow"));
                        return;
                      }

                      setFormError(null);
                      try {
                        if (isFollowing) await unfollowCommunity(item.id);
                        else await followCommunity(item.id);
                        setValue((prev) => ({
                          items:
                            prev?.items?.map((c) => {
                              if (c.id !== item.id) return c;
                              const nextFollow = !isFollowing;
                              return {
                                ...c,
                                isFollowing: nextFollow,
                                followerCount: Math.max(
                                  0,
                                  (c.followerCount ?? 0) +
                                    (nextFollow ? 1 : -1),
                                ),
                              };
                            }) ?? [],
                        }));
                      } catch (err: any) {
                        setFormError(err?.message ?? "Failed to update follow");
                      }
                    }}
                    style={({ pressed }) => [
                      styles.followBtn,
                      isFollowing
                        ? {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary,
                          }
                        : {
                            backgroundColor: colors.primarySoft,
                            borderColor: colors.primaryBorder,
                          },
                      pressed ? styles.pressed : null,
                    ]}
                  >
                    <Ionicons
                      name={isFollowing ? "checkmark" : "add"}
                      size={16}
                      color={isFollowing ? "white" : colors.primary}
                    />
                    <Text
                      style={[
                        styles.followText,
                        { color: isFollowing ? "white" : colors.primary },
                      ]}
                    >
                      {isFollowing
                        ? i18n.t("common.following")
                        : i18n.t("common.follow")}
                    </Text>
                  </Pressable>
                </View>

                <View style={[styles.metaRow, rtlRowStyle()]}>
                  <View style={[styles.metaItem, rtlRowStyle()]}>
                    <Ionicons
                      name="people-outline"
                      size={14}
                      color={colors.placeholder}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.placeholder }]}
                    >
                      {followerCount} followers
                    </Text>
                  </View>
                  <View style={[styles.metaItem, rtlRowStyle()]}>
                    <Ionicons
                      name="document-text-outline"
                      size={14}
                      color={colors.placeholder}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.placeholder }]}
                    >
                      {postCount} posts
                    </Text>
                  </View>
                  <View style={[styles.metaItem, rtlRowStyle()]}>
                    <Ionicons
                      name="link-outline"
                      size={14}
                      color={colors.placeholder}
                    />
                    <Text
                      style={[styles.metaText, { color: colors.placeholder }]}
                    >
                      {item.slug}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {i18n.t("community.noCommunities")}
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textMuted }]}>
                {isAdmin
                  ? i18n.t("community.noCommunitiesAdmin")
                  : i18n.t("community.noCommunitiesUser")}
              </Text>
            </View>
          }
        />

        {formError ? (
          <Text style={[styles.error, { color: colors.danger }]}>
            {formError}
          </Text>
        ) : null}
      </Screen>
    </TabSwipeContainer>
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

  adminCard: {
    marginTop: 14,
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

  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 12,
  },
  pressed: { opacity: 0.95 },

  cardTop: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  cardMain: { flex: 1, gap: 6 },
  name: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  desc: { color: "#475569", fontWeight: "700", lineHeight: 20 },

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

  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  metaText: { color: "#64748B", fontWeight: "900" },

  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900", color: "#0F172A" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
