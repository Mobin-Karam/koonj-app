import { api } from "./client";
import type { DmConversation, DmMessage, Paginated } from "../types/api";

export async function listConversations() {
  const res = await api.get<{ items: { conversation: DmConversation }[] }>("/dm/conversations");
  return res.data.items.map((i) => i.conversation);
}

export async function openConversation(userId: string) {
  const res = await api.post<{ conversation: { id: string; otherUser: { id: string; username: string } } }>(
    "/dm/conversations",
    { userId }
  );
  return res.data.conversation;
}

export async function listMessages(conversationId: string, params?: { page?: number; limit?: number }) {
  const res = await api.get<Paginated<DmMessage>>(`/dm/conversations/${conversationId}/messages`, { params });
  return res.data;
}

export async function sendMessage(conversationId: string, body: string) {
  const res = await api.post<{ message: DmMessage }>(`/dm/conversations/${conversationId}/messages`, { body });
  return res.data.message;
}

