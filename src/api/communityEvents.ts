import { api } from "./client";

import type { CommunityEvent, Paginated } from "../types/api";

export async function listCommunityEvents(communityId: string, params?: { page?: number; limit?: number }) {
  const res = await api.get<Paginated<CommunityEvent>>(`/communities/${communityId}/events`, { params });
  return res.data;
}

export async function createCommunityEvent(
  communityId: string,
  input: { title: string; description?: string; startsAt: string; endsAt?: string | null; location?: string }
) {
  const res = await api.post<{ event: CommunityEvent }>(`/communities/${communityId}/events`, input);
  return res.data.event;
}

export async function updateCommunityEvent(
  communityId: string,
  eventId: string,
  patch: Partial<{ title: string; description: string; startsAt: string; endsAt: string | null; location: string; cancelled: boolean }>
) {
  const res = await api.patch<{ event: CommunityEvent }>(`/communities/${communityId}/events/${eventId}`, patch);
  return res.data.event;
}

export async function deleteCommunityEvent(communityId: string, eventId: string) {
  const res = await api.delete<{ ok: true }>(`/communities/${communityId}/events/${eventId}`);
  return res.data;
}

