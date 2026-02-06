function readPublicEnv(key: string): string | undefined {
  try {
    const p = typeof process !== "undefined" ? (process as any) : undefined;
    const value = p?.env?.[key];
    return typeof value === "string" && value.trim().length ? value : undefined;
  } catch {
    return undefined;
  }
}

export const env = {
  apiBaseUrl: readPublicEnv("EXPO_PUBLIC_API_BASE_URL") ?? "http://localhost:4000/api/v1",
  socketBaseUrl: readPublicEnv("EXPO_PUBLIC_SOCKET_BASE_URL") ?? "http://localhost:4000"
};

