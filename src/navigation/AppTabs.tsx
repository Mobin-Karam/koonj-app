import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import React from "react";

import { useI18n } from "../context/LanguageContext";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { CommunityNavigator } from "./SubRootNavigation/CommunityNavigator";
import { GamesNavigator } from "./SubRootNavigation/GamesNavigator";
import { HubNavigator } from "./SubRootNavigation/HubNavigator";
import type { AppTabsParamList } from "./types";
import NotificationsNavigator from "./SubRootNavigation/NotificationsNavigator";

const Tab = createBottomTabNavigator<AppTabsParamList>();

export function AppTabs() {
  const i18n = useI18n();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const name =
            route.name === "ExploreTab"
              ? "home-outline"
              : route.name === "CommunityTab"
                ? "chatbubbles-outline"
                : route.name === "AddTab"
                  ? "add-outline"
                  : route.name === "GamesTab"
                    ? "game-controller-outline"
                    : route.name === "NotificationsTab"
                      ? "notifications-outline"
                      : "ellipse-outline";
          return <Ionicons name={name as any} size={size} color={color} />;
        },
        
      })}
    >
      <Tab.Screen
        name="ExploreTab"
        component={HubNavigator}
        options={{ title: i18n.t("tabs.home") ?? i18n.t("tabs.hub") }}
      />
      <Tab.Screen
        name="CommunityTab"
        component={CommunityNavigator}
        options={{ title: i18n.t("tabs.community") }}
      />
      <Tab.Screen
        name="AddTab"
        component={CommunityNavigator}
        options={{ title: i18n.t("tabs.add") }}
      />
      <Tab.Screen
        name="GamesTab"
        component={GamesNavigator}
        options={{ title: i18n.t("tabs.games") }}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsNavigator}
        options={{ title: i18n.t("profile.notifications") }}
      />
    </Tab.Navigator>
  );
}
