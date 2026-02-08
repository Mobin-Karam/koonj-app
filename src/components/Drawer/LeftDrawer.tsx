import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { ProfileScreen } from "@/src/screens/ProfileScreen";
import { ProfileNavigator } from "@/src/navigation/ProfileNavigator";

const Drawer = createDrawerNavigator();

export function LeftDrawer() {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="ProfileHome" component={ProfileNavigator} />
    </Drawer.Navigator>
  );
}
