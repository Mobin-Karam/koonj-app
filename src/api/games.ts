import { api } from "./client";
import type { Game, Paginated, User } from "../types/api";

export async function listGames(params?: { page?: number; limit?: number; categoryId?: string }) {
  const res = await api.get<Paginated<Game>>("/games", { params });
  return res.data;
}

export async function getGame(gameId: string) {
  const res = await api.get<{ game: Game }>(`/games/${gameId}`);
  return res.data.game;
}

export async function createGame(input: {
  title: string;
  description?: string;
  categoryId: string;
  maps?: any[];
}) {
  const res = await api.post<{ game: Game }>("/games", input);
  return res.data.game;
}

export async function updateGame(
  gameId: string,
  patch: Partial<{ title: string; description: string; categoryId: string; maps: any[] }>
) {
  const res = await api.patch<{ game: Game }>(`/games/${gameId}`, patch);
  return res.data.game;
}

export async function deleteGame(gameId: string) {
  const res = await api.delete<{ ok: true }>(`/games/${gameId}`);
  return res.data;
}

export async function guessStep(gameId: string, stepId: string, guess: string) {
  const res = await api.post<{ correct: boolean; xpAwarded: number; user?: User }>(
    `/games/${gameId}/steps/${stepId}/guess`,
    { guess }
  );
  return res.data;
}

export async function completeGame(gameId: string) {
  const res = await api.post<{ ok: true; totalXp: number; solvedSteps: number; totalSteps: number; completedAt: string }>(
    `/games/${gameId}/complete`
  );
  return res.data;
}
