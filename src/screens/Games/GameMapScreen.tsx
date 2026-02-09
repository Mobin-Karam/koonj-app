import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { completeGame, getGame, guessStep } from "../../api/games";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { XpSummaryCard } from "../../components/XpSummaryCard";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { useAsync } from "../../hooks/useAsync";
import type { GamesStackParamList } from "../../navigation/types";
import {
  getGameProgress,
  setUnlockedStep,
} from "../../storage/progressStorage";
import type { GameStep } from "../../types/api";
import { rtl, rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<GamesStackParamList, "GameMap">;

export function GameMapScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const { loading, error, value, run } = useAsync<any>();
  const [unlockedOrder, setUnlockedOrder] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<GameStep | null>(null);
  const [guessText, setGuessText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const game = await getGame(route.params.gameId);
        const map = game.maps?.[route.params.mapIndex];
        if (!map) return { game, map: null, unlockedOrder: 0 };

        const steps = (map.steps ?? [])
          .slice()
          .sort((a: any, b: any) => a.order - b.order);
        const firstOrder = steps[0]?.order ?? 0;

        let unlocked = firstOrder;
        if (auth.user) {
          const progress = await getGameProgress(auth.user.id, game.id);
          const stored =
            progress.unlockedByMap?.[String(route.params.mapIndex)];
          if (typeof stored === "number")
            unlocked = Math.max(firstOrder, stored);
        }

        return { game, map: { ...map, steps }, unlockedOrder: unlocked };
      }),
    [run, route.params.gameId, route.params.mapIndex, auth.user],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (value?.map?.name) navigation.setOptions({ title: value.map.name });
  }, [navigation, value?.map?.name]);

  useEffect(() => {
    if (typeof value?.unlockedOrder === "number")
      setUnlockedOrder(value.unlockedOrder);
  }, [value?.unlockedOrder]);

  useEffect(() => {
    setGuessText("");
  }, [unlockedOrder]);

  useEffect(() => {
    if (activeStep) {
      setGuessText("");
    }
  }, [activeStep?.order]);

  const steps: GameStep[] = useMemo(() => value?.map?.steps ?? [], [value]);
  const solvedCount = useMemo(
    () => steps.filter((s) => s.order < unlockedOrder).length,
    [steps, unlockedOrder],
  );
  const progressPct = useMemo(
    () => (steps.length ? Math.min(1, solvedCount / steps.length) : 0),
    [steps.length, solvedCount],
  );

  if (loading && !value)
    return <LoadingView label={i18n.t("common.loading")} />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  if (!value?.map) return <ErrorView message="Map not found" onRetry={load} />;

  return (
    <Screen>
      <View
        style={[
          styles.hero,
          { borderColor: colors.border, backgroundColor: colors.surface },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }, rtlTextStyle()]}>
          {value.map.name}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Progress: {solvedCount}/{steps.length} · Next:{" "}
          {unlockedOrder === Number.MAX_SAFE_INTEGER ? "Done" : unlockedOrder}
        </Text>

        <View
          style={[styles.progressTrack, { backgroundColor: colors.border }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(progressPct * 100)}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </View>

        {feedback ? (
          <View
            style={[
              styles.notice,
              {
                borderColor:
                  feedback.type === "error"
                    ? colors.dangerBorder
                    : colors.successBorder,
                backgroundColor:
                  feedback.type === "error"
                    ? colors.dangerSoft
                    : colors.successSoft,
              },
            ]}
          >
            <Ionicons
              name={
                feedback.type === "error"
                  ? "close-circle-outline"
                  : "checkmark-circle-outline"
              }
              size={18}
              color={feedback.type === "error" ? colors.danger : colors.success}
            />
            <Text
              style={[
                styles.noticeText,
                { color: colors.text },
                rtlTextStyle(),
              ]}
            >
              {feedback.text}
            </Text>
          </View>
        ) : null}

        {auth.user ? (
          <XpSummaryCard
            variant="compact"
            level={auth.user.level}
            xpTotal={auth.user.xpTotal}
            xpMonthly={auth.user.xpMonthly}
            style={styles.xpCard}
          />
        ) : null}
      </View>

      <FlatList
        data={steps}
        keyExtractor={(item) => item._id ?? String(item.order)}
        contentContainerStyle={styles.mapList}
        renderItem={({ item, index }) => {
          const isUnlocked = item.order <= unlockedOrder;
          const isSolved = item.order < unlockedOrder;
          const isCurrent =
            unlockedOrder !== Number.MAX_SAFE_INTEGER &&
            item.order === unlockedOrder;
          const bubbleOnLeft = index % 2 === 0 ? !rtl.isRTL : rtl.isRTL;

          const bubbleInner = (
            <>
              <View style={[styles.bubbleHeader, rtlRowStyle()]}>
                <View style={styles.bubbleHeaderLeft}>
                  <Text
                    style={[styles.bubbleKicker, { color: colors.textMuted }]}
                  >
                    {!isUnlocked
                      ? "Locked"
                      : isSolved
                        ? "Solved"
                        : isCurrent
                          ? "Current"
                          : "Step"}
                  </Text>
                  <Text
                    style={[
                      styles.bubbleTitle,
                      { color: colors.text },
                      rtlTextStyle(),
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                </View>
                <Text style={[styles.bubbleOrder, { color: colors.textMuted }]}>
                  #{item.order}
                </Text>
              </View>

              <Text
                style={[
                  styles.bubbleBody,
                  { color: colors.textMuted },
                  rtlTextStyle(),
                ]}
                numberOfLines={isUnlocked ? 5 : 2}
              >
                {isUnlocked
                  ? item.instruction
                  : "Complete previous steps to unlock."}
              </Text>

              {isCurrent ? (
                <View style={styles.tapRow}>
                  <Ionicons
                    name="expand-outline"
                    size={16}
                    color={colors.primary}
                  />
                  <Text
                    style={[
                      styles.tapHint,
                      { color: colors.primary },
                      rtlTextStyle(),
                    ]}
                  >
                    Tap to answer
                  </Text>
                </View>
              ) : null}
            </>
          );

          const bubbleStyle = [
            styles.bubble,
            { borderColor: colors.border, backgroundColor: colors.surface },
            bubbleOnLeft ? styles.bubbleLeft : styles.bubbleRight,
            !isUnlocked
              ? [
                  styles.bubbleLocked,
                  {
                    backgroundColor: colors.surface2,
                    borderColor: colors.border,
                  },
                ]
              : null,
            isCurrent
              ? [
                  styles.bubbleCurrent,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]
              : null,
          ];

          const bubble = isCurrent ? (
            <Pressable
              onPress={() => setActiveStep(item)}
              style={({ pressed }) => [
                bubbleStyle,
                pressed ? styles.pressed : null,
              ]}
            >
              {bubbleInner}
            </Pressable>
          ) : (
            <View style={bubbleStyle}>{bubbleInner}</View>
          );

          return (
            <View style={styles.mapRow}>
              <View style={styles.sideCol}>{bubbleOnLeft ? bubble : null}</View>

              <View style={styles.centerCol}>
                <View
                  style={[
                    styles.line,
                    index === 0 ? styles.lineHidden : null,
                    item.order <= unlockedOrder ? styles.lineActive : null,
                  ]}
                />

                <View
                  style={[
                    styles.node,
                    isSolved ? styles.nodeSolved : null,
                    isCurrent ? styles.nodeCurrent : null,
                    !isUnlocked ? styles.nodeLocked : null,
                  ]}
                >
                  {isSolved ? (
                    <Ionicons name="checkmark" size={18} color="white" />
                  ) : isCurrent ? (
                    <Ionicons name="flag-outline" size={16} color="white" />
                  ) : !isUnlocked ? (
                    <Ionicons
                      name="lock-closed"
                      size={16}
                      color={colors.placeholder}
                    />
                  ) : (
                    <Text style={[styles.nodeText, { color: colors.text }]}>
                      {item.order}
                    </Text>
                  )}
                </View>

                <View
                  style={[
                    styles.line,
                    index === steps.length - 1 ? styles.lineHidden : null,
                    item.order < unlockedOrder ? styles.lineActive : null,
                  ]}
                />
              </View>

              <View style={styles.sideCol}>
                {!bubbleOnLeft ? bubble : null}
              </View>
            </View>
          );
        }}
      />

      {!auth.user ? (
        <View
          style={[
            styles.note,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryBorder,
            },
          ]}
        >
          <Text
            style={[styles.noteText, { color: colors.text }, rtlTextStyle()]}
          >
            Login to save your progress and appear on the leaderboard.
          </Text>
        </View>
      ) : null}

      <Modal
        visible={Boolean(activeStep)}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setActiveStep(null)}
      >
        <Screen>
          <View style={[styles.modalHeader, rtlRowStyle()]}>
            <Pressable
              onPress={() => setActiveStep(null)}
              style={({ pressed }) => [
                styles.closeBtn,
                pressed ? styles.pressed : null,
              ]}
            >
              <Ionicons name="close" size={22} color={colors.text} />
            </Pressable>
            <View style={styles.modalHeaderText}>
              <Text
                style={[
                  styles.modalKicker,
                  { color: colors.textMuted },
                  rtlTextStyle(),
                ]}
              >
                Step #{activeStep?.order ?? ""}
              </Text>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.text },
                  rtlTextStyle(),
                ]}
                numberOfLines={2}
              >
                {activeStep?.title ?? ""}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.modalCard,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[
                styles.modalBody,
                { color: colors.textMuted },
                rtlTextStyle(),
              ]}
            >
              {activeStep?.instruction ?? ""}
            </Text>
          </View>

          <View style={styles.modalForm}>
            <TextInput
              value={guessText}
              onChangeText={setGuessText}
              placeholder="Enter your guess..."
              placeholderTextColor={colors.placeholder}
              autoCapitalize="none"
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.inputBg,
                  color: colors.text,
                },
                rtlTextStyle(),
              ]}
              editable={!submitting}
            />
            <Button
              label={submitting ? "Checking..." : "Submit Guess"}
              disabled={
                !auth.isAuthenticated ||
                submitting ||
                guessText.trim().length < 1 ||
                !activeStep?._id
              }
              onPress={async () => {
                if (!auth.user || !activeStep?._id) return;
                setSubmitting(true);
                setFeedback(null);
                try {
                  const res = await guessStep(
                    value.game.id,
                    activeStep._id,
                    guessText.trim(),
                  );
                  if (!res.correct) {
                    setFeedback({
                      type: "error",
                      text: "Wrong guess. Try again.",
                    });
                    return;
                  }

                  if (res.user) auth.setUser(res.user);
                  if (res.xpAwarded > 0)
                    setFeedback({
                      type: "success",
                      text: `Correct! +${res.xpAwarded} XP`,
                    });
                  else setFeedback({ type: "success", text: "Correct!" });

                  const stepIndex = steps.findIndex(
                    (s) => s._id === activeStep._id,
                  );
                  const next =
                    stepIndex >= 0 ? steps[stepIndex + 1] : undefined;
                  const nextOrder = next ? next.order : Number.MAX_SAFE_INTEGER;

                  await setUnlockedStep(
                    auth.user.id,
                    value.game.id,
                    route.params.mapIndex,
                    nextOrder,
                  );
                  setUnlockedOrder((prev) => Math.max(prev, nextOrder));
                  setGuessText("");
                  setActiveStep(null);

                  if (!next) {
                    void completeGame(value.game.id).catch(() => undefined);
                  }
                } catch (e: any) {
                  setFeedback({
                    type: "error",
                    text: e?.message ?? "Failed to submit guess",
                  });
                } finally {
                  setSubmitting(false);
                }
              }}
            />
            {!auth.isAuthenticated ? (
              <Text
                style={[
                  styles.loginNote,
                  { color: colors.textMuted },
                  rtlTextStyle(),
                ]}
              >
                Login to submit guesses and earn XP.
              </Text>
            ) : null}
          </View>
        </Screen>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  title: { fontSize: 18, fontWeight: "900" },
  subtitle: { fontWeight: "800" },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: { height: "100%" },

  notice: {
    padding: 12,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
  },
  noticeText: { fontWeight: "800", flex: 1 },
  xpCard: { marginTop: 2 },

  mapList: { gap: 10, paddingTop: 12, paddingBottom: 24 },
  mapRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
    minHeight: 86,
  },
  sideCol: { flex: 1 },
  centerCol: { width: 54, alignItems: "center" },
  line: { flex: 1, width: 3, backgroundColor: "#E2E8F0", borderRadius: 999 },
  lineActive: { backgroundColor: "#0B5FFF" },
  lineHidden: { backgroundColor: "transparent" },
  pressed: { opacity: 0.95 },

  node: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
  },
  nodeSolved: { backgroundColor: "#16A34A", borderColor: "#16A34A" },
  nodeCurrent: { backgroundColor: "#0B5FFF", borderColor: "#0B5FFF" },
  nodeLocked: { backgroundColor: "#F1F5F9", borderColor: "#E2E8F0" },
  nodeText: { fontWeight: "900" },

  bubble: {
    maxWidth: 280,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    gap: 8,
  },
  bubbleLeft: { alignSelf: "flex-end" },
  bubbleRight: { alignSelf: "flex-start" },
  bubbleLocked: { opacity: 0.85 },
  bubbleCurrent: {},
  bubbleHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  bubbleHeaderLeft: { flex: 1, gap: 4 },
  bubbleKicker: { fontWeight: "900" },
  bubbleTitle: { fontWeight: "900" },
  bubbleOrder: { fontWeight: "900" },
  bubbleBody: { fontWeight: "700", lineHeight: 20 },

  tapRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 6 },
  tapHint: { fontWeight: "900" },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontWeight: "800",
  },
  loginNote: { fontWeight: "800" },
  note: { padding: 14, borderRadius: 18, borderWidth: 1 },
  noteText: { fontWeight: "800" },

  modalHeader: { marginBottom: 12, gap: 12, alignItems: "flex-start" },
  closeBtn: { padding: 8, borderRadius: 12 },
  modalHeaderText: { flex: 1, gap: 2 },
  modalKicker: { fontWeight: "900" },
  modalTitle: { fontSize: 18, fontWeight: "900" },
  modalCard: { borderWidth: 1, borderRadius: 18, padding: 14 },
  modalBody: { fontWeight: "700", lineHeight: 20 },
  modalForm: { marginTop: 14, gap: 10 },
});
