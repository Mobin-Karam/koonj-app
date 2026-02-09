import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { resetPassword } from "../../api/auth";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useI18n } from "../../context/LanguageContext";
import type { AuthStackParamList } from "../../navigation/types";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "ResetPassword">;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const initialToken = route.params?.token ?? "";
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mismatch = useMemo(
    () => Boolean(confirm && newPassword !== confirm),
    [newPassword, confirm],
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("auth.resetPassword.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {i18n.t("auth.resetPassword.subtitle")}
        </Text>
      </View>

      <TextField
        label={i18n.t("auth.resetPassword.tokenLabel")}
        autoCapitalize="none"
        value={token}
        onChangeText={setToken}
        placeholder="Paste token from the link"
      />

      <TextField
        label={i18n.t("auth.resetPassword.newPasswordLabel")}
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
        placeholder="At least 8 characters"
      />

      <TextField
        label={i18n.t("auth.resetPassword.confirmPasswordLabel")}
        secureTextEntry
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Repeat password"
        error={mismatch ? i18n.t("auth.resetPassword.mismatch") : undefined}
      />

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}
      {done ? (
        <View
          style={[
            styles.notice,
            {
              backgroundColor: colors.successSoft,
              borderColor: colors.successBorder,
            },
          ]}
        >
          <Text style={[styles.noticeText, { color: colors.success }]}>
            {i18n.t("auth.resetPassword.done")}
          </Text>
        </View>
      ) : null}

      <Button
        label={
          loading
            ? i18n.t("auth.resetPassword.saving")
            : i18n.t("auth.resetPassword.reset")
        }
        disabled={
          loading ||
          token.trim().length < 10 ||
          newPassword.length < 8 ||
          mismatch
        }
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            await resetPassword({ token: token.trim(), newPassword });
            setDone(true);
          } catch (e: any) {
            setError(e?.message ?? "Failed to reset password");
          } finally {
            setLoading(false);
          }
        }}
      />

      <View style={styles.footer}>
        <Button
          label={i18n.t("auth.resetPassword.backToLogin")}
          variant="secondary"
          onPress={() => navigation.navigate("Login")}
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
  noticeText: { fontWeight: "800" },
  footer: { marginTop: 16, flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
