import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { getMyStats, me } from "../../api/user";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TabSwipeContainer } from "../../components/TabSwipeContainer";
import { XpSummaryCard } from "../../components/XpSummaryCard";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { useNotifications } from "../../context/NotificationsContext";
import { useAsync } from "../../hooks/useAsync";
import type { ProfileStackParamList } from "../../navigation/types";
import type { UserStats } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<ProfileStackParamList, "ProfileHome">;

function formatIsoDay(value?: string) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 10);
}

export function ProfileScreen({ navigation }: Props) {
  const auth = useAuth();
  const notif = useNotifications();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    loading: statsLoading,
    error: statsError,
    value: stats,
    run: runStats,
  } = useAsync<UserStats>();

  const loadStats = useCallback(() => {
    if (!auth.isAuthenticated) return Promise.resolve(null);
    return runStats(() => getMyStats());
  }, [auth.isAuthenticated, runStats]);

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    void loadStats();
  }, [auth.isAuthenticated, loadStats]);

  const user = auth.user;
  const settings = user?.settings;
  const themeMode = settings?.theme ?? "system";
  const visibility = settings?.privacy?.profileVisibility ?? "public";
  const showOnline = settings?.privacy?.showOnlineStatus ?? true;
  const allowFriends = settings?.connection?.allowFriendRequests ?? true;
  const allowMessages = settings?.connection?.allowMessages ?? true;

  const roleLabel = user?.role === "admin" ? "Admin" : "User";

  const statCards = useMemo(() => {
    const s = stats;
    if (!s) return [];
    return [
      {
        label: "Followers",
        value: s.followersCount,
        icon: "people-outline" as const,
        tint: colors.primary,
      },
      {
        label: "Following",
        value: s.followingCount,
        icon: "person-add-outline" as const,
        tint: colors.primary,
      },
      {
        label: "Communities",
        value: s.communitiesFollowingCount,
        icon: "chatbubbles-outline" as const,
        tint: colors.warning,
      },
      {
        label: "Games",
        value: s.gamesCompletedCount,
        icon: "trophy-outline" as const,
        tint: colors.success,
      },
      {
        label: "Posts",
        value: s.postsCount,
        icon: "document-text-outline" as const,
        tint: colors.primary,
      },
      {
        label: "Comments",
        value: s.commentsCount,
        icon: "chatbox-ellipses-outline" as const,
        tint: colors.warning,
      },
      {
        label: "Chats",
        value: s.conversationsCount,
        icon: "mail-outline" as const,
        tint: colors.primary,
      },
      {
        label: "Unread",
        value: s.unreadNotificationsCount,
        icon: "notifications-outline" as const,
        tint: colors.warning,
      },
    ];
  }, [colors.primary, colors.success, colors.warning, stats]);

  if (!auth.isAuthenticated || !auth.user) {
    return (
      <TabSwipeContainer current="ProfileTab">
        <Screen>
          <Text style={[styles.title, { color: colors.text }]}>
            {i18n.t("profile.title")}
          </Text>
          <Text style={[styles.note, { color: colors.textMuted }]}>
            {i18n.t("profile.loginToView")}
          </Text>
        </Screen>
      </TabSwipeContainer>
    );
  }

  return (
    <TabSwipeContainer current="ProfileTab">
      <Screen>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.hero,
              {
                borderColor: colors.primaryBorder,
                backgroundColor: colors.primarySoft,
              },
            ]}
          >
            <View style={[styles.heroTop, rtlRowStyle()]}>
              <Avatar name={auth.user.username} size={76} />

              <View style={styles.heroText}>
                <Text
                  style={[
                    styles.heroName,
                    { color: colors.text },
                    rtlTextStyle(),
                  ]}
                  numberOfLines={1}
                >
                  {auth.user.username}
                </Text>
                <Text
                  style={[
                    styles.heroEmail,
                    { color: colors.textMuted },
                    rtlTextStyle(),
                  ]}
                  numberOfLines={1}
                >
                  {auth.user.email}
                </Text>

                <View style={[styles.pillsRow, rtlRowStyle()]}>
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={14}
                      color={colors.primary}
                    />
                    <Text style={[styles.pillText, { color: colors.text }]}>
                      {roleLabel}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="star-outline"
                      size={14}
                      color={colors.warning}
                    />
                    <Text style={[styles.pillText, { color: colors.text }]}>
                      Lv {auth.user.level ?? 1}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="flash-outline"
                      size={14}
                      color={colors.warning}
                    />
                    <Text style={[styles.pillText, { color: colors.text }]}>
                      {auth.user.xpTotal ?? 0} XP
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={[styles.heroActions, rtlRowStyle()]}>
              <Button
                label={
                  loading
                    ? i18n.t("profile.refreshing")
                    : i18n.t("profile.refresh")
                }
                variant="secondary"
                disabled={loading}
                onPress={async () => {
                  setLoading(true);
                  setError(null);
                  try {
                    const [u] = await Promise.all([me(), loadStats()]);
                    auth.setUser(u);
                  } catch (e: any) {
                    setError(e?.message ?? "Failed to refresh");
                  } finally {
                    setLoading(false);
                  }
                }}
              />
            </View>
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {"Actions"}
          </Text>
          <View style={styles.actionsWrap}>
            <Button
              label={i18n.t("profile.players")}
              variant="secondary"
              onPress={() => navigation.navigate("Players")}
            />
            <Button
              label={
                notif.unreadCount
                  ? `${i18n.t("profile.notifications")} (${notif.unreadCount})`
                  : i18n.t("profile.notifications")
              }
              variant="secondary"
              onPress={() => navigation.navigate("Notifications")}
            />
            <Button
              label={i18n.t("profile.messages")}
              variant="secondary"
              onPress={() => navigation.navigate("Messages")}
            />
            {auth.user.role === "admin" ? (
              <Button
                label={i18n.t("profile.adminPanel")}
                variant="secondary"
                onPress={() => navigation.navigate("AdminHome")}
              />
            ) : null}
          </View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {i18n.t("profile.progress")}
          </Text>
          <XpSummaryCard
            level={auth.user.level}
            xpTotal={auth.user.xpTotal}
            xpMonthly={auth.user.xpMonthly}
          />

          <View
            style={[
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <View style={[styles.cardHeaderRow, rtlRowStyle()]}>
              <View style={[styles.cardTitleRow, rtlRowStyle()]}>
                <Ionicons
                  name="stats-chart-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  Your stats
                </Text>
              </View>
              {statsLoading ? (
                <Text style={[styles.cardHint, { color: colors.textMuted }]}>
                  Loading...
                </Text>
              ) : null}
              {statsError ? (
                <Text style={[styles.cardHint, { color: colors.danger }]}>
                  {statsError}
                </Text>
              ) : null}
            </View>

            {stats ? (
              <View style={styles.statsGrid}>
                {statCards.map((s) => (
                  <View
                    key={s.label}
                    style={[
                      styles.statCardWrap,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.surface2,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.statIcon,
                        { backgroundColor: s.tint + "22" },
                      ]}
                    >
                      <Ionicons name={s.icon} size={18} color={s.tint} />
                    </View>
                    <Text style={[styles.statValue, { color: colors.text }]}>
                      {s.value}
                    </Text>
                    <Text
                      style={[styles.statLabel, { color: colors.textMuted }]}
                    >
                      {s.label}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View
            style={[
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <View style={[styles.cardTitleRow, rtlRowStyle()]}>
              <Ionicons
                name="settings-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                {i18n.t("profile.settingsSnapshot")}
              </Text>
            </View>

            <View style={styles.kvList}>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Theme
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  {themeMode}
                </Text>
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Visibility
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  {visibility}
                </Text>
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Online status
                </Text>
                {/* <Text style={[styles.kvValue, { color: colors.text }]}>
                  {showOnline ? "Shown" : "Hidden"}
                </Text> */}
                <Ionicons
                  name={
                    showOnline
                      ? "checkmark-circle-outline"
                      : "close-circle-outline"
                  }
                  size={18}
                  color={showOnline ? colors.success : colors.danger}
                />
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Friend requests
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  <Ionicons
                    name={
                      allowFriends
                        ? "checkmark-circle-outline"
                        : "close-circle-outline"
                    }
                    size={18}
                    color={allowFriends ? colors.success : colors.danger}
                  />
                </Text>
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Messages
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  <Ionicons
                    name={
                      allowMessages
                        ? "checkmark-circle-outline"
                        : "close-circle-outline"
                    }
                    size={18}
                    color={allowMessages ? colors.success : colors.danger}
                  />
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.card,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <View style={[styles.cardTitleRow, rtlRowStyle()]}>
              <Ionicons
                name="person-circle-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={[styles.cardTitle, { color: colors.text }]}>
                Account
              </Text>
            </View>

            <View style={styles.kvList}>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  User ID
                </Text>
                <Text
                  style={[
                    styles.kvValueMono,
                    { color: colors.text },
                    rtlTextStyle(),
                  ]}
                  numberOfLines={1}
                >
                  {auth.user.id}
                </Text>
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Created
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  {formatIsoDay(auth.user.createdAt)}
                </Text>
              </View>
              <View style={[styles.kvRow, rtlRowStyle()]}>
                <Text style={[styles.kvKey, { color: colors.textMuted }]}>
                  Updated
                </Text>
                <Text style={[styles.kvValue, { color: colors.text }]}>
                  {formatIsoDay(auth.user.updatedAt)}
                </Text>
              </View>
            </View>
          </View>

          {error ? (
            <Text style={[styles.inlineError, { color: colors.danger }]}>
              {error}
            </Text>
          ) : null}
          <View style={styles.actionsWrap}>
            <Button
              label={i18n.t("profile.logout")}
              variant="danger"
              onPress={() => {
                auth.signOut();
              }}
            />
          </View>
        </ScrollView>
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: "900" },
  note: { marginTop: 10, color: "#444", fontWeight: "700" },
  scroll: { paddingBottom: 24, gap: 14 },

  hero: {
    borderWidth: 1,
    borderRadius: 22,
    padding: 14,
    gap: 14,
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  heroText: { flex: 1, gap: 6 },
  heroName: { fontSize: 20, fontWeight: "900" },
  heroEmail: { fontWeight: "700" },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pillText: { fontWeight: "900" },
  heroActions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

  sectionTitle: {
    marginTop: 4,
    marginBottom: -2,
    fontSize: 16,
    fontWeight: "900",
  },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  cardTitle: { fontWeight: "900" },
  cardHint: { fontWeight: "800" },

  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 },
  statCardWrap: {
    width: "48%",
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 18, fontWeight: "900" },
  statLabel: { fontWeight: "800" },

  kvList: { marginTop: 10, gap: 10 },
  kvRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  kvKey: { fontWeight: "800" },
  kvValue: { fontWeight: "900" },
  kvValueMono: { fontWeight: "900", fontFamily: "monospace", flex: 1 },

  actionsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  inlineError: { marginTop: 10, fontWeight: "800" },
});
