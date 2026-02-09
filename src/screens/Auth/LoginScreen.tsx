import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { env } from "../../config/env";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import type { AuthStackParamList } from "../../navigation/types";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();
  WebBrowser.maybeCompleteAuthSession();
  const [googleRequest, googleResponse, googlePromptAsync] =
    Google.useIdTokenAuthRequest({
      clientId: env.googleClientId ?? "",
    });

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (googleResponse?.type === "success" && googleResponse.params?.id_token) {
      (async () => {
        setGoogleLoading(true);
        setError(null);
        try {
          await auth.signInWithGoogle({
            idToken: googleResponse.params.id_token,
          });
        } catch (e: any) {
          setError(e?.message ?? "Google sign-in failed");
        } finally {
          setGoogleLoading(false);
        }
      })();
    }
  }, [googleResponse, auth]);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("auth.login.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {i18n.t("auth.login.subtitle")}
        </Text>
      </View>

      <TextField
        label={i18n.t("auth.login.identifierLabel")}
        autoCapitalize="none"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="player@example.com"
      />
      <TextField
        label={i18n.t("auth.login.passwordLabel")}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholder="••••••••"
      />

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}

      <View style={styles.linksRow}>
        <Button
          label={i18n.t("auth.login.forgotPassword")}
          variant="secondary"
          onPress={() => navigation.navigate("ForgotPassword")}
          style={styles.linkBtn}
        />
        <Button
          label={i18n.t("auth.login.forgotUsername")}
          variant="secondary"
          onPress={() => navigation.navigate("ForgotUsername")}
          style={styles.linkBtn}
        />
      </View>

      <Button
        label={
          loading ? i18n.t("auth.login.signingIn") : i18n.t("auth.login.signIn")
        }
        disabled={loading || !identifier || !password}
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            await auth.signIn({ identifier, password });
          } catch (e: any) {
            setError(e?.message ?? "Login failed");
          } finally {
            setLoading(false);
          }
        }}
      />

      <Button
        label={i18n.t("auth.login.useOtp")}
        variant="secondary"
        onPress={() => navigation.navigate("OtpLogin")}
        style={{ marginTop: 10 }}
      />

      <Button
        label={
          googleLoading
            ? i18n.t("auth.login.signingIn")
            : i18n.t("auth.login.continueWithGoogle")
        }
        variant="secondary"
        disabled={!env.googleClientId || googleLoading || !googleRequest}
        onPress={async () => {
          setError(null);
          await googlePromptAsync();
        }}
        style={{ marginTop: 10 }}
      />

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textMuted }]}>
          {i18n.t("auth.login.noAccount")}
        </Text>
        <Button
          label={i18n.t("auth.login.createOne")}
          variant="secondary"
          onPress={() => navigation.navigate("Register")}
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
  linksRow: {
    marginBottom: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  linkBtn: { flexGrow: 1 },
  footer: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  footerText: { fontWeight: "600" },
});
