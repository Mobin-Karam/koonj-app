import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { GamesStackParamList } from "./types";
import { GameDetailsScreen } from "../screens/GameDetailsScreen";
import { GameMapScreen } from "../screens/GameMapScreen";
import { GamesListScreen } from "../screens/GamesListScreen";
import { useI18n } from "../context/LanguageContext";

const Stack = createNativeStackNavigator<GamesStackParamList>();

export function GamesNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen name="GamesHome" component={GamesListScreen} options={{ title: i18n.t("tabs.games") }} />
      <Stack.Screen name="GameDetails" component={GameDetailsScreen} options={{ title: i18n.t("tabs.games") }} />
      <Stack.Screen name="GameMap" component={GameMapScreen} options={{ title: i18n.t("tabs.games") }} />
    </Stack.Navigator>
  );
}
