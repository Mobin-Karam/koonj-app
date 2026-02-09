export const env = {
  // Prefer Expo public env (see EAS profiles) with safe fallbacks.
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_URL ?? "https://nexteragame.liara.run/api/v1",
  socketBaseUrl:
    process.env.EXPO_PUBLIC_SOCKET_URL ?? "https://nexteragame.liara.run",
  googleClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
  useMocks: process.env.EXPO_PUBLIC_USE_MOCKS === "true",
};
