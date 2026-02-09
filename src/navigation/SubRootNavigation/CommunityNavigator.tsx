import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useI18n } from "../../context/LanguageContext";
import { CommunitiesScreen } from "../../screens/CommunitiesScreen";
import { CommunityEventsScreen } from "../../screens/CommunityEventsScreen";
import { CommunityPageScreen } from "../../screens/CommunityPageScreen";
import { CommunityPollsScreen } from "../../screens/CommunityPollsScreen";
import { CreatePostScreen } from "../../screens/CreatePostScreen";
import { PostDetailsScreen } from "../../screens/PostDetailsScreen";
import type { CommunityStackParamList } from "../types";

const Stack = createNativeStackNavigator<CommunityStackParamList>();

export function CommunityNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="CommunityHome"
        component={CommunitiesScreen}
        options={{ title: i18n.t("tabs.community") }}
      />
      <Stack.Screen
        name="CommunityPage"
        component={CommunityPageScreen}
        options={{ title: i18n.t("tabs.community") }}
      />
      <Stack.Screen
        name="CommunityEvents"
        component={CommunityEventsScreen}
        options={{ title: "Events" }}
      />
      <Stack.Screen
        name="CommunityPolls"
        component={CommunityPollsScreen}
        options={{ title: "Polls" }}
      />
      <Stack.Screen
        name="CreatePost"
        component={CreatePostScreen}
        options={{ title: "New Post" }}
      />
      <Stack.Screen
        name="PostDetails"
        component={PostDetailsScreen}
        options={{ title: "Post" }}
      />
    </Stack.Navigator>
  );
}
