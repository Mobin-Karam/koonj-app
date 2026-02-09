import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import type { AuthStackParamList } from "../../navigation/types";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export function RegisterScreen({ navigation }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("auth.register.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {i18n.t("auth.register.subtitle")}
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
      <TextField
        label={i18n.t("auth.register.username")}
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
        placeholder="player_1"
      />
      <TextField
        label={i18n.t("auth.register.password")}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
      />

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <Button
        label={
          loading
            ? i18n.t("auth.register.creating")
            : i18n.t("auth.register.createAccount")
        }
        disabled={loading || !email || !username || password.length < 8}
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            await auth.signUp({ email, username, password });
          } catch (e: any) {
            setError(e?.message ?? "Registration failed");
          } finally {
            setLoading(false);
          }
        }}
      />

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          {i18n.t("auth.register.haveAccount")}
        </Text>
        <Button
          label={i18n.t("auth.register.login")}
          variant="secondary"
          onPress={() => navigation.navigate("Login")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 16, gap: 6 },
  title: { fontSize: 24, fontWeight: "900" },
  subtitle: { fontWeight: "600" },
  error: { marginVertical: 10, fontWeight: "700" },
  footer: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footerText: { fontWeight: "600" },
});
