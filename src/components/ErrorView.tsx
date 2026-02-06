import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "./Button";
import { useAppTheme } from "../ui/theme";

export function ErrorView({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Something went wrong</Text>
      <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      {onRetry ? <Button label="Retry" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, justifyContent: "center" },
  title: { fontWeight: "900", fontSize: 16 },
  message: { fontWeight: "700" }
});
