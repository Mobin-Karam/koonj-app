import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useAppTheme } from "../ui/theme";
import { ProfileIconButton } from "./ProfileIconButton";
import { useAuth } from "../context/AuthContext";

export function Screen({
  children,
  style,
  showProfileButton = true
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  showProfileButton?: boolean;
}) {
  const { colors } = useAppTheme();
  const auth = useAuth();
  const shouldShowProfile = showProfileButton && auth.isAuthenticated;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }, style]}>
        {shouldShowProfile ? (
          <View style={styles.profileBtnWrap}>
            <ProfileIconButton />
          </View>
        ) : null}
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1, padding: 16 },
  profileBtnWrap: { position: "absolute", top: 10, right: 10, zIndex: 10 }
});
