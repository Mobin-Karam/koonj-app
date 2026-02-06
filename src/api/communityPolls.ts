import { api } from "./client";

import type { CommunityPoll, Paginated } from "../types/api";

export async function listCommunityPolls(communityId: string, params?: { page?: number; limit?: number }) {
  const res = await api.get<Paginated<CommunityPoll>>(`/communities/${communityId}/polls`, { params });
  return res.data;
}

export async function createCommunityPoll(
  communityId: string,
  input: { question: string; options: string[]; closesAt?: string | null }
) {
  const res = await api.post<{ poll: CommunityPoll }>(`/communities/${communityId}/polls`, input);
  return res.data.poll;
}

export async function voteCommunityPoll(communityId: string, pollId: string, optionIndex: number) {
  const res = await api.put<{ poll: CommunityPoll }>(`/communities/${communityId}/polls/${pollId}/vote`, { optionIndex });
  return res.data.poll;
}

export async function clearCommunityPollVote(communityId: string, pollId: string) {
  const res = await api.delete<{ poll: CommunityPoll }>(`/communities/${communityId}/polls/${pollId}/vote`);
  return res.data.poll;
}

