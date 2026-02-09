import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useI18n } from "../../../context/LanguageContext";
import { AdminCategoriesScreen } from "../../../screens/Admin/AdminCategoriesScreen";
import { AdminGamesScreen } from "../../../screens/Admin/AdminGamesScreen";
import { AdminHomeScreen } from "../../../screens/Admin/AdminHomeScreen";
import { ChatScreen } from "../../../screens/Chat/ChatScreen";
import { MessagesScreen } from "../../../screens/Chat/MessagesScreen";
import { NotificationsScreen } from "../../../screens/NotificationsScreen";
import { PlayerProfileScreen } from "../../../screens/Profile/PlayerProfileScreen";
import { PlayersScreen } from "../../../screens/Profile/PlayersScreen";
import { ProfileScreen } from "../../../screens/Profile/ProfileScreen";
import type { ProfileStackParamList } from "../../types";

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ProfileHome"
        component={ProfileScreen}
        options={{ title: i18n.t("tabs.profile") }}
      />
      <Stack.Screen
        name="Players"
        component={PlayersScreen}
        options={{ title: i18n.t("profile.players") }}
      />
      <Stack.Screen
        name="PlayerProfile"
        component={PlayerProfileScreen}
        options={{ title: "Player" }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: i18n.t("profile.notifications") }}
      />
      <Stack.Screen
        name="Messages"
        component={MessagesScreen}
        options={{ title: i18n.t("profile.messages") }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{ title: "Chat" }}
      />
      <Stack.Screen
        name="AdminHome"
        component={AdminHomeScreen}
        options={{ title: "Admin" }}
      />
      <Stack.Screen
        name="AdminCategories"
        component={AdminCategoriesScreen}
        options={{ title: "Manage Categories" }}
      />
      <Stack.Screen
        name="AdminGames"
        component={AdminGamesScreen}
        options={{ title: "Manage Games" }}
      />
    </Stack.Navigator>
  );
}
