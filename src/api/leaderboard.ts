import { api } from "./client";
import type { LeaderboardResponse } from "../types/api";

export async function getLeaderboard(params?: { limit?: number }) {
  const res = await api.get<LeaderboardResponse>("/leaderboard", { params });
  return res.data;
}

