import { NotificationsScreen } from "@/src/screens/NotificationsScreen";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { NotificationsStackParamList } from "../types";

const Stack = createNativeStackNavigator<NotificationsStackParamList>();

const NotificationsNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
};

export default NotificationsNavigator;
