import { api } from "./client";
import type { Comment, Paginated, Post } from "../types/api";

export async function listPosts(params?: { page?: number; limit?: number; communityId?: string; categoryId?: string; tag?: string }) {
  const res = await api.get<Paginated<Post>>("/community/posts", { params });
  return res.data;
}

export async function createPost(input: { title: string; body: string; communityId?: string | null; categoryId?: string | null; tags?: string[] }) {
  const res = await api.post<{ post: Post }>("/community/posts", input);
  return res.data.post;
}

export async function updatePost(
  postId: string,
  patch: Partial<{ title: string; body: string; communityId: string | null; categoryId: string | null; tags: string[] }>
) {
  const res = await api.patch<{ post: Post }>(`/community/posts/${postId}`, patch);
  return res.data.post;
}

export async function deletePost(postId: string) {
  const res = await api.delete<{ ok: true }>(`/community/posts/${postId}`);
  return res.data;
}

export async function getPost(postId: string) {
  const res = await api.get<{ post: Post }>(`/community/posts/${postId}`);
  return res.data.post;
}

export async function incrementView(postId: string) {
  const res = await api.post<{ metrics: { postId: string; viewCount: number } }>(
    `/community/posts/${postId}/view`
  );
  return res.data.metrics;
}

export async function listComments(postId: string) {
  const res = await api.get<{ comments: Comment[] }>(`/community/posts/${postId}/comments`);
  return res.data.comments;
}

export async function createComment(postId: string, body: string) {
  const res = await api.post<{ comment: Comment }>(`/community/posts/${postId}/comments`, { body });
  return res.data.comment;
}

export async function replyToComment(commentId: string, body: string) {
  const res = await api.post<{ comment: Comment }>(`/community/comments/${commentId}/replies`, { body });
  return res.data.comment;
}

export async function deleteComment(commentId: string) {
  const res = await api.delete<{ ok: true; soft?: boolean }>(`/community/comments/${commentId}`);
  return res.data;
}

export async function updateComment(commentId: string, body: string) {
  const res = await api.patch<{ comment: Comment }>(`/community/comments/${commentId}`, { body });
  return res.data.comment;
}

export async function likePost(postId: string) {
  const res = await api.put(`/community/posts/${postId}/like`);
  return res.data;
}

export async function unlikePost(postId: string) {
  const res = await api.delete(`/community/posts/${postId}/like`);
  return res.data;
}

export async function votePost(postId: string, value: 1 | -1) {
  const res = await api.put(`/community/posts/${postId}/vote`, { value });
  return res.data;
}

export async function clearPostVote(postId: string) {
  const res = await api.delete(`/community/posts/${postId}/vote`);
  return res.data;
}

export async function likeComment(commentId: string) {
  const res = await api.put(`/community/comments/${commentId}/like`);
  return res.data;
}

export async function unlikeComment(commentId: string) {
  const res = await api.delete(`/community/comments/${commentId}/like`);
  return res.data;
}

export async function voteComment(commentId: string, value: 1 | -1) {
  const res = await api.put(`/community/comments/${commentId}/vote`, { value });
  return res.data;
}

export async function clearCommentVote(commentId: string) {
  const res = await api.delete(`/community/comments/${commentId}/vote`);
  return res.data;
}
