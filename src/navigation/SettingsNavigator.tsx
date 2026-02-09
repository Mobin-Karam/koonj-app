import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { SettingsStackParamList } from "./types";
import { SettingsScreen } from "../screens/SettingsScreen";
import { WalletScreen } from "../screens/WalletScreen";
import { useI18n } from "../context/LanguageContext";

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen name="SettingsHome" component={SettingsScreen} options={{ title: i18n.t("tabs.settings") }} />
      <Stack.Screen name="Wallet" component={WalletScreen} options={{ title: i18n.t("wallet.title") }} />
    </Stack.Navigator>
  );
}
