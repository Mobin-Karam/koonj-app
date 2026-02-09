import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { IntroScreen } from "../../../screens/IntroScreen";
import type { IntroStackParamList } from "../../types";

const Stack = createNativeStackNavigator<IntroStackParamList>();

export function IntroNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Intro" component={IntroScreen} />
    </Stack.Navigator>
  );
}
