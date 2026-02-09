import {
  createNavigationContainerRef,
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import * as Linking from "expo-linking";
import React, { useEffect, useMemo, useState } from "react";

import { LoadingView } from "../components/LoadingView";
import { useAuth } from "../context/AuthContext";
import { useIntro } from "../context/IntroContext";
import { useI18n } from "../context/LanguageContext";
import { useThemeMode } from "../context/ThemeContext";
import { darkPalette, lightPalette } from "../ui/palette";

import { HeaderButtonsProvider } from "react-navigation-header-buttons/HeaderButtonsProvider";
import { AppTabs } from "./AppTabs";
import { AuthNavigator } from "./SubRootNavigation/OtherNavigator/AuthNavigator";
import { IntroNavigator } from "./SubRootNavigation/OtherNavigator/IntroNavigator";

const stackType = "native";

type RootStackParamList = {
  IntroFlow: undefined;
  AuthFlow: undefined;
  AppFlow: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const navRef = createNavigationContainerRef<RootStackParamList>();

export function RootNavigator() {
  const i18n = useI18n();
  const intro = useIntro();
  const auth = useAuth();
  const theme = useThemeMode();
  const [forceAuthFlow, setForceAuthFlow] = useState(false);

  useEffect(() => {
    const handleUrl = (url: string | null | undefined) => {
      if (!url) return;
      const parsed = Linking.parse(url);
      if (parsed.path === "reset-password") setForceAuthFlow(true);
    };

    void Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener("url", ({ url }) => handleUrl(url));
    return () => sub.remove();
  }, []);

  const targetFlow = useMemo<keyof RootStackParamList>(() => {
    if (auth.isAuthenticated) return "AppFlow";
    if (forceAuthFlow) return "AuthFlow";
    if (!intro.hasSeenIntro) return "IntroFlow";
    return "AuthFlow";
  }, [auth.isAuthenticated, forceAuthFlow, intro.hasSeenIntro]);

  useEffect(() => {
    if (!navRef.isReady()) return;
    const root = navRef.getRootState();
    const currentRoot = root.routes[root.index]?.name as
      | keyof RootStackParamList
      | undefined;
    if (currentRoot && currentRoot !== targetFlow) {
      navRef.resetRoot({ index: 0, routes: [{ name: targetFlow }] });
    }
  }, [targetFlow]);

  const linking = useMemo(
    () => ({
      prefixes: [Linking.createURL("/"), "nextera://"],
      config: {
        screens: {
          AuthFlow: {
            screens: {
              ResetPassword: "reset-password",
            },
          },
        },
      },
    }),
    [],
  );

  if (i18n.loading || intro.loading || auth.initializing)
    return <LoadingView label="Starting..." />;

  const palette = theme.isDark ? darkPalette : lightPalette;
  const navTheme = {
    ...(theme.isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme.isDark ? DarkTheme : DefaultTheme).colors,
      primary: palette.primary,
      background: palette.background,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      notification: palette.primary,
    },
  };

  return (
    <NavigationContainer
      ref={navRef}
      // React Navigation typing is strict; expo-linking config is valid at runtime.
      linking={linking as any}
      theme={navTheme as any}
    >
      <HeaderButtonsProvider stackType={stackType}>
        <Stack.Navigator
          initialRouteName={targetFlow}
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="IntroFlow" component={IntroNavigator} />
          <Stack.Screen name="AuthFlow" component={AuthNavigator} />
          <Stack.Screen name="AppFlow" component={AppTabs} />
        </Stack.Navigator>
      </HeaderButtonsProvider>
    </NavigationContainer>
  );
}
