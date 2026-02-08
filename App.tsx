import React from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "./src/context/AuthContext";
import { IntroProvider } from "./src/context/IntroContext";
import { LanguageProvider } from "./src/context/LanguageContext";
import { NotificationsProvider } from "./src/context/NotificationsContext";
import { ThemeProvider, useThemeMode } from "./src/context/ThemeContext";
import { AppErrorBoundary } from "./src/components/AppErrorBoundary";
import { RootNavigator } from "./src/navigation/RootNavigator";

enableScreens();


function AppShell() {
  const theme = useThemeMode();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={theme.isDark ? "light" : "dark"} />
        <AppErrorBoundary>
            <RootNavigator />
        </AppErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <IntroProvider>
          <AuthProvider>
            <NotificationsProvider>
              <AppShell />
            </NotificationsProvider>
          </AuthProvider>
        </IntroProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
