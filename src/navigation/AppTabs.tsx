import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { CommunityNavigator } from "./CommunityNavigator";
import { GamesNavigator } from "./GamesNavigator";
import { HubNavigator } from "./HubNavigator";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { ProfileNavigator } from "./ProfileNavigator";
import { SettingsNavigator } from "./SettingsNavigator";
import type { AppTabsParamList } from "./types";
import { useI18n } from "../context/LanguageContext";

const Tab = createBottomTabNavigator<AppTabsParamList>();

export function AppTabs() {
  const i18n = useI18n();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const name =
            route.name === "HubTab"
              ? "home-outline"
              : route.name === "GamesTab"
                ? "game-controller-outline"
                : route.name === "CommunityTab"
                  ? "chatbubbles-outline"
                  : route.name === "SettingsTab"
                    ? "settings-outline"
                    : route.name === "NotificationsTab"
                      ? "notifications-outline"
                      : route.name === "ProfileTab"
                        ? "person-circle-outline"
                        : "ellipse-outline";
          return <Ionicons name={name as any} size={size} color={color} />;
        }
      })}
    >
      <Tab.Screen name="HubTab" component={HubNavigator} options={{ title: i18n.t("tabs.home") ?? i18n.t("tabs.hub") }} />
      <Tab.Screen name="GamesTab" component={GamesNavigator} options={{ title: i18n.t("tabs.games") }} />
      <Tab.Screen name="CommunityTab" component={CommunityNavigator} options={{ title: i18n.t("tabs.community") }} />
      <Tab.Screen name="SettingsTab" component={SettingsNavigator} options={{ title: i18n.t("tabs.settings") }} />
      <Tab.Screen name="NotificationsTab" component={NotificationsScreen} options={{ title: i18n.t("profile.notifications") }} />
      <Tab.Screen name="ProfileTab" component={ProfileNavigator} options={{ title: i18n.t("tabs.profile") }} />
    </Tab.Navigator>
  );
}
