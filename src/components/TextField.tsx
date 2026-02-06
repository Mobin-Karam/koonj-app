import React from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

import { rtlTextStyle } from "../ui/rtl";
import { useAppTheme } from "../ui/theme";

export function TextField({
  label,
  error,
  ...props
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...props}
        style={[
          styles.input,
          { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text },
          rtlTextStyle(),
          props.style
        ]}
        placeholderTextColor={colors.placeholder}
      />
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: { marginBottom: 6, fontWeight: "800" },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  error: { marginTop: 6, fontWeight: "700" }
});
