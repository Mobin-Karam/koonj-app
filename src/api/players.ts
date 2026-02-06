import { api } from "./client";
import type { Paginated, PublicUser } from "../types/api";

export async function searchPlayers(params: { q: string; page?: number; limit?: number }) {
  const res = await api.get<Paginated<PublicUser>>("/users/search", { params });
  return res.data;
}

export async function getPlayer(userId: string) {
  const res = await api.get<{ user: PublicUser; followersCount: number; followingCount: number; isFollowing: boolean }>(
    `/users/${userId}`
  );
  return res.data;
}

export async function followPlayer(userId: string) {
  const res = await api.put<{ ok: true; isFollowing: true }>(`/users/${userId}/follow`);
  return res.data;
}

export async function unfollowPlayer(userId: string) {
  const res = await api.delete<{ ok: true; isFollowing: false }>(`/users/${userId}/follow`);
  return res.data;
}

