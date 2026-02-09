import React from "react";

import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TabSwipeContainer } from "../../components/TabSwipeContainer";
import { useI18n } from "../../context/LanguageContext";
import { useAsync } from "../../hooks/useAsync";
import type {
  HubCategory,
  LeaderboardResponse
} from "../../types/api";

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
      <Screen></Screen>
    </TabSwipeContainer>
  );
}
