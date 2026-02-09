import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AntDesign from "@expo/vector-icons/AntDesign";

import type { HubStackParamList } from "./types";
import { HubScreen } from "../screens/HubScreen";
import { useI18n } from "../context/LanguageContext";
import {
  Divider,
  HeaderButton,
  HeaderButtonProps,
  HeaderButtons,
  HiddenItem,
  HiddenItemProps,
  Item,
  ItemProps,
  OverflowMenu,
} from "react-navigation-header-buttons";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { ProfileNavigator } from "./ProfileNavigator";
import { ProfileScreen } from "../screens/ProfileScreen";
import { LeftDrawer } from "../components/Drawer/LeftDrawer";

const Stack = createNativeStackNavigator<HubStackParamList>();

export function HubNavigator() {
  const i18n = useI18n();

  const MaterialHeaderButton = (props: HeaderButtonProps) => (
    // the `props` here come from <Item ... />
    // you may access them and pass something else to `HeaderButton` if you like
    <HeaderButton IconComponent={Ionicons} iconSize={23} {...props} />
  );

  const ReusableHiddenItem = ({
    onPress,
  }: Pick<HiddenItemProps, "onPress">) => (
    <HiddenItem title="hidden2" onPress={onPress} disabled />
  );

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HubHome"
        component={HubScreen}
        options={{
          headerRight: () => (
            <HeaderButtons HeaderButtonComponent={MaterialHeaderButton}>
              <Item title="Profile" iconName="person-circle-outline" />
            </HeaderButtons>
          ),
          title: i18n.t("tabs.hub"),
          headerTitleAlign: "center",
          headerTitleStyle: {
            fontWeight: "bold",
          },
          headerLeft: () => (
            <HeaderButtons HeaderButtonComponent={MaterialHeaderButton}>
              <Item
                title="search"
                iconName="search"
                onPress={() => alert("search")}
              />
              <OverflowMenu
                OverflowIcon={({ color }) => (
                  <MaterialIcons name="more-horiz" size={23} color={color} />
                )}
              >
                <HiddenItem title="hidden1" onPress={() => alert("hidden1")} />
                <Divider />
                <ReusableHiddenItem onPress={() => alert("hidden2")} />
              </OverflowMenu>
            </HeaderButtons>
          ),
        }}
      />
    </Stack.Navigator>
  );
}
