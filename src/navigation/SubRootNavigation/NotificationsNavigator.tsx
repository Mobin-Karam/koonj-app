import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NotificationsStackParamList } from "../types";
import { NotificationsScreen } from "@/src/screens/NotificationsScreen";

const Stack = createNativeStackNavigator<NotificationsStackParamList>();

const NotificationsNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
};

export default NotificationsNavigator;
