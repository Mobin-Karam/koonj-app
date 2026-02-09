import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { remindUsername } from "../../api/auth";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useI18n } from "../../context/LanguageContext";
import type { AuthStackParamList } from "../../navigation/types";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotUsername">;

export function ForgotUsernameScreen({ navigation }: Props) {
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("auth.forgotUsername.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {i18n.t("auth.forgotUsername.subtitle")}
        </Text>
      </View>

      <TextField
        label={i18n.t("auth.register.email")}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        placeholder="player@example.com"
      />

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}
      {done ? (
        <View
          style={[
            styles.notice,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryBorder,
            },
          ]}
        >
          <Text style={[styles.noticeText, { color: colors.text }]}>
            {i18n.t("auth.forgotUsername.done")}
          </Text>
        </View>
      ) : null}

      <Button
        label={
          loading
            ? i18n.t("auth.forgotUsername.sending")
            : i18n.t("auth.forgotUsername.send")
        }
        disabled={loading || !email.includes("@")}
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            await remindUsername({ email: email.trim() });
            setDone(true);
          } catch (e: any) {
            setError(e?.message ?? "Failed to send email");
          } finally {
            setLoading(false);
          }
        }}
      />

      <View style={styles.footer}>
        <Button
          label={i18n.t("auth.forgotUsername.backToLogin")}
          variant="secondary"
          onPress={() => navigation.navigate("Login")}
        />
        <Button
          label={i18n.t("auth.forgotUsername.resetPassword")}
          variant="secondary"
          onPress={() => navigation.navigate("ForgotPassword")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 16, gap: 6 },
  title: { fontSize: 22, fontWeight: "900" },
  subtitle: { fontWeight: "600" },
  error: { marginVertical: 10, fontWeight: "700" },
  notice: { marginVertical: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  noticeText: { fontWeight: "700" },
  footer: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
