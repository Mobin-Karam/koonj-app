function readPublicEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

export const env = {
  apiBaseUrl: readPublicEnv("EXPO_PUBLIC_API_URL"),
  socketBaseUrl: readPublicEnv("EXPO_PUBLIC_SOCKET_URL"),
};
