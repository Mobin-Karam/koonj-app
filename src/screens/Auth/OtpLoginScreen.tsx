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

type Props = NativeStackScreenProps<AuthStackParamList, "OtpLogin">;

export function OtpLoginScreen({ navigation }: Props) {
  const auth = useAuth();
  const i18n = useI18n();
  const { colors } = useAppTheme();

  const [step, setStep] = useState<"request" | "verify">("request");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [expiresIn, setExpiresIn] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disabled = !phone || loading;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {i18n.t("auth.otp.title")}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          {step === "request"
            ? i18n.t("auth.otp.subtitle")
            : i18n.t("auth.otp.subtitleVerify")}
        </Text>
      </View>

      <TextField
        label={i18n.t("auth.otp.phoneLabel")}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoCapitalize="none"
        placeholder="+989121234567"
        editable={!loading}
      />

      {step === "verify" ? (
        <>
          <TextField
            label={i18n.t("auth.otp.codeLabel")}
            value={code}
            onChangeText={setCode}
            keyboardType="number-pad"
            autoCapitalize="none"
            placeholder="12345"
          />
          <TextField
            label={i18n.t("auth.otp.emailOptional")}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
          />
          <TextField
            label={i18n.t("auth.otp.usernameOptional")}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            placeholder="player_1"
          />
        </>
      ) : null}

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}
      {expiresIn ? (
        <Text style={[styles.info, { color: colors.textMuted }]}>
          {i18n.t("auth.otp.expiresIn", { seconds: expiresIn })}
        </Text>
      ) : null}

      {step === "request" ? (
        <Button
          label={
            loading
              ? i18n.t("auth.otp.requesting")
              : i18n.t("auth.otp.requestCode")
          }
          disabled={disabled}
          onPress={async () => {
            setLoading(true);
            setError(null);
            try {
              const res = await auth.requestOtp(phone);
              setExpiresIn(res.expiresInSeconds);
              setStep("verify");
            } catch (e: any) {
              setError(e?.message ?? "Failed to request OTP");
            } finally {
              setLoading(false);
            }
          }}
        />
      ) : (
        <Button
          label={
            loading
              ? i18n.t("auth.otp.verifying")
              : i18n.t("auth.otp.verifyCode")
          }
          disabled={!code || disabled}
          onPress={async () => {
            setLoading(true);
            setError(null);
            try {
              await auth.verifyOtp({
                phone,
                code,
                email: email || undefined,
                username: username || undefined,
              });
              navigation.replace("Login");
            } catch (e: any) {
              setError(e?.message ?? "Failed to verify OTP");
            } finally {
              setLoading(false);
            }
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: 16, gap: 6 },
  title: { fontSize: 24, fontWeight: "900" },
  subtitle: { fontWeight: "600" },
  error: { marginVertical: 10, fontWeight: "700" },
  info: { marginVertical: 6, fontWeight: "600" },
});
