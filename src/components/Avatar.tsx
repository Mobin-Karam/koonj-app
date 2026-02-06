import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useAppTheme } from "../ui/theme";

export function Avatar({
  name,
  size = 56
}: {
  name: string;
  size?: number;
}) {
  const { colors } = useAppTheme();
  const initial = name?.trim()?.[0]?.toUpperCase() ?? "?";

  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary }
      ]}
    >
      <Text style={styles.text}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  text: { color: "white", fontWeight: "900", fontSize: 22 }
});
