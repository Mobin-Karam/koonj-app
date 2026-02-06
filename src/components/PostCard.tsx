import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import type { Post } from "../types/api";
import { rtlRowStyle, rtlTextStyle } from "../ui/rtl";
import { useAppTheme } from "../ui/theme";

function formatWhen(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString();
}

export function PostCard({
  post,
  onPress
}: {
  post: Post;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const when = useMemo(() => formatWhen(post.createdAt), [post.createdAt]);
  const communityName = post.community?.name;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: colors.border, backgroundColor: colors.surface },
        pressed ? styles.pressed : null
      ]}
    >
      <View style={[styles.badgesRow, rtlRowStyle()]}>
        {communityName ? (
          <View style={[styles.badge, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}>
            <Ionicons name="people-outline" size={12} color={colors.primary} />
            <Text style={[styles.badgeText, { color: colors.primary }]} numberOfLines={1}>
              {communityName}
            </Text>
          </View>
        ) : null}

        {post.category?.name ? (
          <View style={[styles.badge, { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder }]}>
            <Ionicons name="apps-outline" size={12} color={colors.warning} />
            <Text style={[styles.badgeText, { color: colors.warning }]} numberOfLines={1}>
              {post.category.name}
            </Text>
          </View>
        ) : null}

        <View style={styles.spacer} />
        {when ? <Text style={[styles.when, { color: colors.placeholder }]}>{when}</Text> : null}
      </View>

      <Text style={[styles.title, { color: colors.text }, rtlTextStyle()]} numberOfLines={2}>
        {post.title}
      </Text>
      <Text style={[styles.body, { color: colors.textMuted }, rtlTextStyle()]} numberOfLines={3}>
        {post.body}
      </Text>

      <View style={[styles.footerRow, rtlRowStyle()]}>
        <View style={[styles.authorRow, rtlRowStyle()]}>
          <Ionicons name="person-circle-outline" size={18} color={colors.placeholder} />
          <Text style={[styles.author, { color: colors.textMuted }]} numberOfLines={1}>
            {post.author?.username ?? "unknown"}
          </Text>
        </View>

        <View style={[styles.metricsRow, rtlRowStyle()]}>
          <View style={[styles.metric, rtlRowStyle()]}>
            <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.placeholder} />
            <Text style={[styles.metricText, { color: colors.placeholder }]}>{post.commentCount}</Text>
          </View>
          <View style={[styles.metric, rtlRowStyle()]}>
            <Ionicons name="eye-outline" size={14} color={colors.placeholder} />
            <Text style={[styles.metricText, { color: colors.placeholder }]}>{post.viewCount}</Text>
          </View>
          <View style={[styles.metric, rtlRowStyle()]}>
            <Ionicons name="heart-outline" size={14} color={colors.placeholder} />
            <Text style={[styles.metricText, { color: colors.placeholder }]}>{post.likeCount}</Text>
          </View>
          <View style={[styles.metric, rtlRowStyle()]}>
            <Ionicons name="caret-up-outline" size={14} color={colors.placeholder} />
            <Text style={[styles.metricText, { color: colors.placeholder }]}>{post.upVoteCount}</Text>
          </View>
          <View style={[styles.metric, rtlRowStyle()]}>
            <Ionicons name="caret-down-outline" size={14} color={colors.placeholder} />
            <Text style={[styles.metricText, { color: colors.placeholder }]}>{post.downVoteCount}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10
  },
  pressed: { opacity: 0.95 },

  badgesRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  spacer: { flex: 1 },
  when: { fontWeight: "800" },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  badgeText: { fontWeight: "900" },

  title: { fontSize: 16, fontWeight: "900" },
  body: { fontWeight: "700", lineHeight: 20 },

  footerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  authorRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  author: { fontWeight: "800" },
  metricsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "flex-end" },
  metric: { flexDirection: "row", alignItems: "center", gap: 4 },
  metricText: { fontWeight: "900" }
});
