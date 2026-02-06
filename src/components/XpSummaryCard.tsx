import React, { useMemo } from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "../ui/theme";

function clamp01(n: number) {
  if (Number.isNaN(n)) return 0;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function safeInt(n: unknown) {
  if (typeof n !== "number") return 0;
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

type Variant = "full" | "compact";

export function XpSummaryCard({
  level,
  xpTotal,
  xpMonthly,
  variant = "full",
  style
}: {
  level?: number;
  xpTotal?: number;
  xpMonthly?: number;
  variant?: Variant;
  style?: ViewStyle;
}) {
  const { colors } = useAppTheme();

  const stats = useMemo(() => {
    const total = safeInt(xpTotal);
    const derivedLevel = Math.floor(total / 5000) + 1;
    const lv = typeof level === "number" && level > 0 ? Math.floor(level) : derivedLevel;

    const levelStartXp = (lv - 1) * 5000;
    const progressInLevel = Math.max(0, total - levelStartXp);
    const remaining = Math.max(0, lv * 5000 - total);
    const pct = clamp01(progressInLevel / 5000);

    return { lv, total, progressInLevel, remaining, pct };
  }, [level, xpTotal]);

  const monthly = safeInt(xpMonthly);

  return (
    <View
      style={[
        styles.card,
        { borderColor: colors.border, backgroundColor: colors.surface },
        variant === "compact" ? styles.cardCompact : null,
        style
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.levelBadge, { backgroundColor: colors.primarySoft, borderColor: colors.primaryBorder }]}>
          <Ionicons name="trophy-outline" size={16} color={colors.primary} />
          <Text style={[styles.levelText, { color: colors.text }]}>Level {stats.lv}</Text>
        </View>

        <View style={[styles.totalPill, { backgroundColor: colors.warningSoft, borderColor: colors.warningBorder }]}>
          <Ionicons name="flash-outline" size={16} color={colors.warning} />
          <Text style={[styles.totalText, { color: colors.warning }]}>{stats.total} XP</Text>
        </View>
      </View>

      <View style={[styles.bar, { backgroundColor: colors.border }]}>
        <View style={[styles.barFill, { width: `${Math.round(stats.pct * 100)}%`, backgroundColor: colors.warning }]} />
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.metaText, { color: colors.textMuted }]}>
          {stats.progressInLevel}/5000 XP to next level
        </Text>

        {variant === "full" ? (
          <View style={[styles.monthlyPill, { backgroundColor: colors.successSoft, borderColor: colors.successBorder }]}>
            <Ionicons name="calendar-outline" size={14} color={colors.success} />
            <Text style={[styles.monthlyText, { color: colors.success }]}>{monthly} this month</Text>
          </View>
        ) : (
          <Text style={[styles.metaText, { color: colors.textMuted }]}>{stats.remaining} XP left</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 12
  },
  cardCompact: { paddingVertical: 12 },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },

  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  levelText: { fontWeight: "900" },

  totalPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  totalText: { fontWeight: "900" },

  bar: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden"
  },
  barFill: { height: "100%" },

  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  metaText: { fontWeight: "700" },

  monthlyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1
  },
  monthlyText: { fontWeight: "900" }
});
