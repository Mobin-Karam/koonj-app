import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { HubStackParamList } from "./types";
import { HubScreen } from "../screens/HubScreen";
import { useI18n } from "../context/LanguageContext";

const Stack = createNativeStackNavigator<HubStackParamList>();

export function HubNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen name="HubHome" component={HubScreen} options={{ title: i18n.t("tabs.hub") }}  />
    </Stack.Navigator>
  );
}
