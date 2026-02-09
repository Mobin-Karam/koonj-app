import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { useI18n } from "../../context/LanguageContext";
import { ForgotPasswordScreen } from "../../screens/ForgotPasswordScreen";
import { ForgotUsernameScreen } from "../../screens/ForgotUsernameScreen";
import { LoginScreen } from "../../screens/LoginScreen";
import { OtpLoginScreen } from "../../screens/OtpLoginScreen";
import { RegisterScreen } from "../../screens/RegisterScreen";
import { ResetPasswordScreen } from "../../screens/ResetPasswordScreen";
import type { AuthStackParamList } from "../types";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  const i18n = useI18n();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: i18n.t("auth.login.signIn") }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ title: i18n.t("auth.register.createAccount") }}
      />
      <Stack.Screen
        name="OtpLogin"
        component={OtpLoginScreen}
        options={{ title: i18n.t("auth.otp.title") }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{ title: i18n.t("auth.forgotPassword.title") }}
      />
      <Stack.Screen
        name="ForgotUsername"
        component={ForgotUsernameScreen}
        options={{ title: i18n.t("auth.forgotUsername.title") }}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={{ title: i18n.t("auth.resetPassword.title") }}
      />
    </Stack.Navigator>
  );
}
