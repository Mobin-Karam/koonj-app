import React, { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { listCategories } from "../api/hubs";
import { getLeaderboard } from "../api/leaderboard";
import { ErrorView } from "../components/ErrorView";
import { LoadingView } from "../components/LoadingView";
import { Screen } from "../components/Screen";
import { TabSwipeContainer } from "../components/TabSwipeContainer";
import { XpSummaryCard } from "../components/XpSummaryCard";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/LanguageContext";
import { useAsync } from "../hooks/useAsync";
import type {
  HubCategory,
  LeaderboardEntry,
  LeaderboardResponse,
} from "../types/api";
import { useAppTheme } from "../ui/theme";

export function HubScreen() {

  const i18n = useI18n();
  const { loading, error, value, run } = useAsync<{
    categories: HubCategory[];
    leaderboard: LeaderboardResponse | null;
  }>();
  if (loading && !value)
    return <LoadingView label={i18n.t("common.loading")} />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <TabSwipeContainer current="HubTab">
      <Screen>
       
      </Screen>
    </TabSwipeContainer>
  );
}

