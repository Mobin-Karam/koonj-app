import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useI18n } from "../../../context/LanguageContext";
import { CreatePostScreen } from "../../../screens/Add/CreatePostScreen";
import { CommunitiesScreen } from "../../../screens/Community/CommunitiesScreen";
import { CommunityEventsScreen } from "../../../screens/Community/CommunityEventsScreen";
import { CommunityPageScreen } from "../../../screens/Community/CommunityPageScreen";
import { CommunityPollsScreen } from "../../../screens/Community/CommunityPollsScreen";
import { PostDetailsScreen } from "../../../screens/Community/PostDetailsScreen";
import type { CommunityStackParamList } from "../../types";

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
