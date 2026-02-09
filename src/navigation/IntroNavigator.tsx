import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import type { IntroStackParamList } from "./types";
import { IntroScreen } from "../screens/IntroScreen";

const Stack = createNativeStackNavigator<IntroStackParamList>();

export function IntroNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Intro" component={IntroScreen} />
    </Stack.Navigator>
  );
}

