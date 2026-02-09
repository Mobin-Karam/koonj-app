import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { StyleSheet, Switch, Text, View } from "react-native";

import { updateSettings } from "../../api/user";
import { Button } from "../../components/Button";
import { Screen } from "../../components/Screen";
import { TabSwipeContainer } from "../../components/TabSwipeContainer";
import { useAuth } from "../../context/AuthContext";
import { useI18n } from "../../context/LanguageContext";
import { ThemeMode, useThemeMode } from "../../context/ThemeContext";
import type { SettingsStackParamList } from "../../navigation/types";
import type { UserSettings } from "../../types/api";
import { useAppTheme } from "../../ui/theme";

export function SettingsScreen() {
  const auth = useAuth();
  const i18n = useI18n();
  const theme = useThemeMode();
  const { colors } = useAppTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<SettingsStackParamList>>();

  const initial = useMemo<UserSettings>(
    () =>
      auth.user?.settings ?? {
        theme: "system",
        privacy: { profileVisibility: "public", showOnlineStatus: true },
        connection: { allowFriendRequests: true, allowMessages: true },
      },
    [auth.user?.settings],
  );

  const [mode, setMode] = useState<ThemeMode>(theme.mode);
  const [profileVisibility, setProfileVisibility] = useState<
    "public" | "friends" | "private"
  >(initial.privacy?.profileVisibility ?? "public");
  const [showOnlineStatus, setShowOnlineStatus] = useState<boolean>(
    initial.privacy?.showOnlineStatus ?? true,
  );
  const [allowFriendRequests, setAllowFriendRequests] = useState<boolean>(
    initial.connection?.allowFriendRequests ?? true,
  );
  const [allowMessages, setAllowMessages] = useState<boolean>(
    initial.connection?.allowMessages ?? true,
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = auth.isAuthenticated;

  return (
    <TabSwipeContainer current="SettingsTab">
      <Screen>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("settings.theme")}
        </Text>
        <View style={styles.row}>
          <Button
            label={i18n.t("settings.light")}
            variant={mode === "light" ? "primary" : "secondary"}
            onPress={() => setMode("light")}
          />
          <Button
            label={i18n.t("settings.dark")}
            variant={mode === "dark" ? "primary" : "secondary"}
            onPress={() => setMode("dark")}
          />
          <Button
            label={i18n.t("settings.system")}
            variant={mode === "system" ? "primary" : "secondary"}
            onPress={() => setMode("system")}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("settings.language")}
        </Text>
        <View style={styles.row}>
          <Button
            label={i18n.t("intro.english")}
            variant={i18n.lang === "en" ? "primary" : "secondary"}
            onPress={() => void i18n.setLang("en")}
          />
          <Button
            label={i18n.t("intro.persian")}
            variant={i18n.lang === "fa" ? "primary" : "secondary"}
            onPress={() => void i18n.setLang("fa")}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("settings.privacy")}
        </Text>
        <View style={styles.row}>
          <Button
            label="Public"
            variant={profileVisibility === "public" ? "primary" : "secondary"}
            onPress={() => setProfileVisibility("public")}
          />
          <Button
            label="Friends"
            variant={profileVisibility === "friends" ? "primary" : "secondary"}
            onPress={() => setProfileVisibility("friends")}
          />
          <Button
            label="Private"
            variant={profileVisibility === "private" ? "primary" : "secondary"}
            onPress={() => setProfileVisibility("private")}
          />
        </View>

        <View
          style={[
            styles.switchRow,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.switchText}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>
              {i18n.t("settings.showOnlineStatus")}
            </Text>
            <Text style={[styles.switchSubtitle, { color: colors.textMuted }]}>
              {i18n.t("settings.showOnlineStatusHint")}
            </Text>
          </View>
          <Switch
            value={showOnlineStatus}
            onValueChange={setShowOnlineStatus}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {i18n.t("settings.connection")}
        </Text>

        <View
          style={[
            styles.switchRow,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.switchText}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>
              {i18n.t("settings.allowFriendRequests")}
            </Text>
            <Text style={[styles.switchSubtitle, { color: colors.textMuted }]}>
              {i18n.t("settings.allowFriendRequestsHint")}
            </Text>
          </View>
          <Switch
            value={allowFriendRequests}
            onValueChange={setAllowFriendRequests}
          />
        </View>

        <View
          style={[
            styles.switchRow,
            { borderColor: colors.border, backgroundColor: colors.surface },
          ]}
        >
          <View style={styles.switchText}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>
              {i18n.t("settings.allowMessages")}
            </Text>
            <Text style={[styles.switchSubtitle, { color: colors.textMuted }]}>
              {i18n.t("settings.allowMessagesHint")}
            </Text>
          </View>
          <Switch value={allowMessages} onValueChange={setAllowMessages} />
        </View>

        <Button
          label={i18n.t("settings.wallet")}
          variant="secondary"
          onPress={() => navigation.navigate("Wallet")}
          style={{ marginVertical: 8 }}
        />

        {!auth.isAuthenticated ? (
          <View
            style={[
              styles.notice,
              {
                backgroundColor: colors.warningSoft,
                borderColor: colors.warningBorder,
              },
            ]}
          >
            <Text style={[styles.noticeText, { color: colors.warning }]}>
              {i18n.t("settings.loginToSave")}
            </Text>
          </View>
        ) : null}

        {error ? (
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        ) : null}

        <Button
          label={
            saving ? i18n.t("settings.saving") : i18n.t("settings.saveSettings")
          }
          disabled={!canSave || saving}
          onPress={async () => {
            setSaving(true);
            setError(null);
            try {
              await theme.setMode(mode);
              const user = await updateSettings({
                theme: mode,
                privacy: { profileVisibility, showOnlineStatus },
                connection: { allowFriendRequests, allowMessages },
              });
              auth.setUser(user);
            } catch (e: any) {
              setError(e?.message ?? "Failed to save settings");
            } finally {
              setSaving(false);
            }
          }}
        />
      </Screen>
    </TabSwipeContainer>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "900",
  },
  row: { flexDirection: "row", gap: 10, flexWrap: "wrap", marginBottom: 6 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    gap: 14,
  },
  switchText: { flex: 1, gap: 4 },
  switchTitle: { fontWeight: "900" },
  switchSubtitle: { fontWeight: "600" },
  notice: { marginVertical: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  noticeText: { fontWeight: "700" },
  error: { marginVertical: 10, fontWeight: "700" },
});
