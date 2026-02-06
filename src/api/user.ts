import { api } from "./client";
import type { User, UserSettings, UserStats } from "../types/api";

export async function me() {
  const res = await api.get<{ user: User }>("/users/me");
  return res.data.user;
}

export async function updateSettings(patch: Partial<UserSettings>) {
  const res = await api.patch<{ user: User }>("/users/me/settings", patch);
  return res.data.user;
}

export async function getMyStats() {
  const res = await api.get<{ stats: UserStats }>("/users/me/stats");
  return res.data.stats;
}
