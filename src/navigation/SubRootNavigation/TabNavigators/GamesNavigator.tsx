import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useI18n } from "../../../context/LanguageContext";
import { GameDetailsScreen } from "../../../screens/Games/GameDetailsScreen";
import { GameMapScreen } from "../../../screens/Games/GameMapScreen";
import { GamesListScreen } from "../../../screens/Games/GamesListScreen";
import type { GamesStackParamList } from "../../types";

const Stack = createNativeStackNavigator<GamesStackParamList>();

export function GamesNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="GamesHome"
        component={GamesListScreen}
        options={{ title: i18n.t("tabs.games") }}
      />
      <Stack.Screen
        name="GameDetails"
        component={GameDetailsScreen}
        options={{ title: i18n.t("tabs.games") }}
      />
      <Stack.Screen
        name="GameMap"
        component={GameMapScreen}
        options={{ title: i18n.t("tabs.games") }}
      />
    </Stack.Navigator>
  );
}
