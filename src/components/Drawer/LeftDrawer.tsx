import { ProfileNavigator } from "@/src/navigation/SubRootNavigation/OtherNavigator/ProfileNavigator";
import { createDrawerNavigator } from "@react-navigation/drawer";
import React from "react";

const Drawer = createDrawerNavigator();

export function LeftDrawer() {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="ProfileHome" component={ProfileNavigator} />
    </Drawer.Navigator>
  );
}
