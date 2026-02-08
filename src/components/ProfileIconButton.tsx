import React, { useCallback } from "react";
import { Pressable, StyleSheet } from "react-native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

import { useAppTheme } from "../ui/theme";

export function ProfileIconButton() {
  const navigation = useNavigation<any>();
  const { colors } = useAppTheme();

  const openProfile = useCallback(() => {
    navigation.dispatch(
      CommonActions.navigate({
        name: "ProfileTab"
      })
    );
  }, [navigation]);

  return (
    <Pressable
      onPress={openProfile}
      accessibilityLabel="Open profile"
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: colors.surface,
          borderColor: colors.primaryBorder
        },
        pressed ? styles.pressed : null
      ]}
    >
      <Ionicons name="person-circle-outline" size={22} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  },
  pressed: { opacity: 0.8 }
});
