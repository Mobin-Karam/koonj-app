import { api } from "./client";
import type { CommunityGroup, Paginated } from "../types/api";

export async function listCommunities(params?: { q?: string; page?: number; limit?: number }) {
  const res = await api.get<Paginated<CommunityGroup>>("/communities", { params });
  return res.data;
}

export async function getCommunity(communityId: string) {
  const res = await api.get<{ community: CommunityGroup }>(`/communities/${communityId}`);
  return res.data.community;
}

export async function createCommunity(input: { name: string; description?: string; icon?: string; order?: number }) {
  const res = await api.post<{ community: CommunityGroup }>("/communities", input);
  return res.data.community;
}

export async function updateCommunity(
  communityId: string,
  patch: Partial<{ name: string; description: string; icon: string; order: number; topics: string[] }>
) {
  const res = await api.patch<{ community: CommunityGroup }>(`/communities/${communityId}`, patch);
  return res.data.community;
}

export async function followCommunity(communityId: string) {
  const res = await api.put<{ ok: true; isFollowing: true }>(`/communities/${communityId}/follow`);
  return res.data;
}

export async function unfollowCommunity(communityId: string) {
  const res = await api.delete<{ ok: true; isFollowing: false }>(`/communities/${communityId}/follow`);
  return res.data;
}
