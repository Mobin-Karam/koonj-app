import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

import { useAppTheme } from "../ui/theme";

export function Button({
  label,
  onPress,
  disabled,
  variant = "primary",
  style
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "danger";
  style?: ViewStyle;
}) {
  const { colors } = useAppTheme();

  const bg =
    variant === "primary"
      ? colors.primary
      : variant === "danger"
        ? colors.danger
        : "transparent";
  const borderColor =
    variant === "secondary"
      ? colors.primaryBorder
      : variant === "danger"
        ? colors.dangerBorder
        : "transparent";
  const textColor = variant === "secondary" ? colors.primary : "#FFFFFF";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: bg },
        variant === "secondary" ? styles.secondary : null,
        variant === "secondary" ? { borderColor } : null,
        disabled ? styles.disabled : null,
        pressed && !disabled ? styles.pressed : null,
        style
      ]}
    >
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center"
  },
  secondary: { borderWidth: 1 },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.9 },
  label: { fontWeight: "800" }
});
