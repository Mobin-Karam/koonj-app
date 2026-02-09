import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  clearCommentVote,
  clearPostVote,
  createComment,
  deleteComment,
  deletePost,
  getPost,
  incrementView,
  likeComment,
  likePost,
  listComments,
  replyToComment,
  unlikeComment,
  unlikePost,
  updateComment,
  voteComment,
  votePost,
} from "../../api/community";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import { connectCommunitySocket } from "../../realtime/communitySocket";
import type { Comment, Post } from "../../types/api";
import { rtl, rtlRowStyle, rtlTextStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<CommunityStackParamList, "PostDetails">;

type CommentNode = Comment & { replies?: CommentNode[] };

function upsertCommentTree(roots: CommentNode[], incoming: CommentNode) {
  if (!incoming.parentComment) {
    const exists = roots.some((c) => c.id === incoming.id);
    return exists
      ? roots.map((c) => (c.id === incoming.id ? { ...c, ...incoming } : c))
      : [...roots, incoming];
  }

  const parentId = incoming.parentComment;

  const walk = (nodes: CommentNode[]): CommentNode[] =>
    nodes.map((n) => {
      if (n.id === parentId) {
        const replies = n.replies ?? [];
        const exists = replies.some((r) => r.id === incoming.id);
        return {
          ...n,
          replies: exists
            ? replies.map((r) =>
                r.id === incoming.id ? { ...r, ...incoming } : r,
              )
            : [...replies, incoming],
        };
      }

      if (n.replies?.length) return { ...n, replies: walk(n.replies) };
      return n;
    });

  return walk(roots);
}

function updateCommentMetrics(
  roots: CommentNode[],
  metrics: any,
): CommentNode[] {
  const walk = (nodes: CommentNode[]): CommentNode[] =>
    nodes.map((n) => {
      if (metrics && metrics.commentId === n.id) {
        return {
          ...n,
          likeCount:
            typeof metrics.likeCount === "number"
              ? metrics.likeCount
              : n.likeCount,
          upVoteCount:
            typeof metrics.upVoteCount === "number"
              ? metrics.upVoteCount
              : n.upVoteCount,
          downVoteCount:
            typeof metrics.downVoteCount === "number"
              ? metrics.downVoteCount
              : n.downVoteCount,
        };
      }
      if (n.replies?.length) return { ...n, replies: walk(n.replies) };
      return n;
    });
  return walk(roots);
}

function patchCommentTree(
  roots: CommentNode[],
  commentId: string,
  patch: Partial<CommentNode>,
): CommentNode[] {
  const walk = (nodes: CommentNode[]): CommentNode[] =>
    nodes.map((n) => {
      if (n.id === commentId) return { ...n, ...patch };
      if (n.replies?.length) return { ...n, replies: walk(n.replies) };
      return n;
    });
  return walk(roots);
}

function removeCommentTree(
  roots: CommentNode[],
  commentId: string,
): CommentNode[] {
  const walk = (nodes: CommentNode[]): CommentNode[] =>
    nodes
      .filter((n) => n.id !== commentId)
      .map((n) => (n.replies?.length ? { ...n, replies: walk(n.replies) } : n));
  return walk(roots);
}

export function PostDetailsScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const { loading, error, value, run } = useAsync<{
    post: Post;
    comments: CommentNode[];
  }>();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommentNode[]>([]);

  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<{
    commentId: string;
    username: string;
  } | null>(null);
  const [replyText, setReplyText] = useState("");

  const [liked, setLiked] = useState(false);
  const [vote, setVote] = useState<1 | -1 | null>(null);
  const canModerate = auth.isAuthenticated && auth.user?.role === "admin";
  const [moderating, setModerating] = useState(false);
  const [moderationError, setModerationError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const [p, c] = await Promise.all([
          getPost(route.params.postId),
          listComments(route.params.postId),
        ]);
        setPost(p);
        setComments(c as CommentNode[]);
        return { post: p, comments: c as CommentNode[] };
      }),
    [run, route.params.postId],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    // view counter: fire-and-forget (no auth required)
    void incrementView(route.params.postId).catch(() => undefined);
  }, [route.params.postId]);

  useEffect(() => {
    const socket = connectCommunitySocket();
    socket.emit("joinPost", { postId: route.params.postId });

    const onPostMetrics = (metrics: any) => {
      if (!metrics || metrics.postId !== route.params.postId) return;
      setPost((prev) =>
        prev
          ? {
              ...prev,
              viewCount:
                typeof metrics.viewCount === "number"
                  ? metrics.viewCount
                  : prev.viewCount,
              likeCount:
                typeof metrics.likeCount === "number"
                  ? metrics.likeCount
                  : prev.likeCount,
              upVoteCount:
                typeof metrics.upVoteCount === "number"
                  ? metrics.upVoteCount
                  : prev.upVoteCount,
              downVoteCount:
                typeof metrics.downVoteCount === "number"
                  ? metrics.downVoteCount
                  : prev.downVoteCount,
            }
          : prev,
      );
    };

    const onCommentCreated = (payload: CommentNode) => {
      setComments((prev) => upsertCommentTree(prev, payload));
    };

    const onCommentUpdated = (metrics: any) => {
      setComments((prev) => updateCommentMetrics(prev, metrics));
    };

    const onCommentEdited = (payload: CommentNode) => {
      setComments((prev) => upsertCommentTree(prev, payload));
    };

    const onCommentDeleted = (payload: any) => {
      const commentId = payload?.commentId ? String(payload.commentId) : null;
      if (!commentId) return;
      setComments((prev) => removeCommentTree(prev, commentId));
    };

    socket.on("post.metrics.updated", onPostMetrics);
    socket.on("comment.created", onCommentCreated);
    socket.on("comment.updated", onCommentUpdated);
    socket.on("comment.edited", onCommentEdited);
    socket.on("comment.deleted", onCommentDeleted);

    return () => {
      socket.emit("leavePost", { postId: route.params.postId });
      socket.off("post.metrics.updated", onPostMetrics);
      socket.off("comment.created", onCommentCreated);
      socket.off("comment.updated", onCommentUpdated);
      socket.off("comment.edited", onCommentEdited);
      socket.off("comment.deleted", onCommentDeleted);
    };
  }, [route.params.postId]);

  const rootComments = useMemo(
    () =>
      comments
        .slice()
        .sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? "")),
    [comments],
  );

  if (loading && !value) return <LoadingView label="Loading post…" />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;
  if (!post) return <ErrorView message="Post not found" onRetry={load} />;

  return (
    <Screen>
      <View style={styles.postCard}>
        <View style={[styles.postBadges, rtlRowStyle()]}>
          {post.community?.name ? (
            <View style={[styles.badge, styles.badgeCommunity]}>
              <Ionicons name="people-outline" size={12} color="#0B5FFF" />
              <Text
                style={[styles.badgeText, styles.badgeTextCommunity]}
                numberOfLines={1}
              >
                {post.community.name}
              </Text>
            </View>
          ) : null}

          {post.category?.name ? (
            <View style={[styles.badge, styles.badgeCategory]}>
              <Ionicons name="apps-outline" size={12} color="#B45309" />
              <Text
                style={[styles.badgeText, styles.badgeTextCategory]}
                numberOfLines={1}
              >
                {post.category.name}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.title, rtlTextStyle()]}>{post.title}</Text>
        <Text style={styles.byline}>
          by {post.author?.username ?? "unknown"}
        </Text>
        <Text style={[styles.body, rtlTextStyle()]}>{post.body}</Text>

        <View style={[styles.metrics, rtlRowStyle()]}>
          <View style={[styles.metricPill, rtlRowStyle()]}>
            <Ionicons name="eye-outline" size={14} color="#475569" />
            <Text style={styles.metric}> {post.viewCount}</Text>
          </View>
          <View style={[styles.metricPill, rtlRowStyle()]}>
            <Ionicons name="heart-outline" size={14} color="#475569" />
            <Text style={styles.metric}> {post.likeCount}</Text>
          </View>
          <View style={[styles.metricPill, rtlRowStyle()]}>
            <Ionicons name="caret-up-outline" size={14} color="#475569" />
            <Text style={styles.metric}> {post.upVoteCount}</Text>
          </View>
          <View style={[styles.metricPill, rtlRowStyle()]}>
            <Ionicons name="caret-down-outline" size={14} color="#475569" />
            <Text style={styles.metric}> {post.downVoteCount}</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          label={liked ? "Unlike" : "Like"}
          variant={liked ? "secondary" : "primary"}
          onPress={async () => {
            if (!auth.isAuthenticated) return;
            if (liked) {
              const res = await unlikePost(post.id);
              setLiked(false);
              if (typeof res.likeCount === "number")
                setPost((p) => (p ? { ...p, likeCount: res.likeCount } : p));
            } else {
              const res = await likePost(post.id);
              setLiked(true);
              if (typeof res.likeCount === "number")
                setPost((p) => (p ? { ...p, likeCount: res.likeCount } : p));
            }
          }}
          disabled={!auth.isAuthenticated}
          style={styles.actionBtn}
        />

        <Button
          label={vote === 1 ? "Upvoted" : "Upvote"}
          variant={vote === 1 ? "secondary" : "primary"}
          onPress={async () => {
            if (!auth.isAuthenticated) return;
            if (vote === 1) {
              const res = await clearPostVote(post.id);
              setVote(null);
              if (
                typeof res.upVoteCount === "number" &&
                typeof res.downVoteCount === "number"
              ) {
                setPost((p) =>
                  p
                    ? {
                        ...p,
                        upVoteCount: res.upVoteCount,
                        downVoteCount: res.downVoteCount,
                      }
                    : p,
                );
              }
            } else {
              const res = await votePost(post.id, 1);
              setVote(1);
              if (
                typeof res.upVoteCount === "number" &&
                typeof res.downVoteCount === "number"
              ) {
                setPost((p) =>
                  p
                    ? {
                        ...p,
                        upVoteCount: res.upVoteCount,
                        downVoteCount: res.downVoteCount,
                      }
                    : p,
                );
              }
            }
          }}
          disabled={!auth.isAuthenticated}
          style={styles.actionBtn}
        />

        <Button
          label={vote === -1 ? "Downvoted" : "Downvote"}
          variant={vote === -1 ? "secondary" : "primary"}
          onPress={async () => {
            if (!auth.isAuthenticated) return;
            if (vote === -1) {
              const res = await clearPostVote(post.id);
              setVote(null);
              if (
                typeof res.upVoteCount === "number" &&
                typeof res.downVoteCount === "number"
              ) {
                setPost((p) =>
                  p
                    ? {
                        ...p,
                        upVoteCount: res.upVoteCount,
                        downVoteCount: res.downVoteCount,
                      }
                    : p,
                );
              }
            } else {
              const res = await votePost(post.id, -1);
              setVote(-1);
              if (
                typeof res.upVoteCount === "number" &&
                typeof res.downVoteCount === "number"
              ) {
                setPost((p) =>
                  p
                    ? {
                        ...p,
                        upVoteCount: res.upVoteCount,
                        downVoteCount: res.downVoteCount,
                      }
                    : p,
                );
              }
            }
          }}
          disabled={!auth.isAuthenticated}
          style={styles.actionBtn}
        />
      </View>

      {moderationError ? (
        <Text style={styles.errorText}>{moderationError}</Text>
      ) : null}

      {canModerate ? (
        <View style={styles.adminRow}>
          <Button
            label={moderating ? "Deleting…" : "Delete Post"}
            variant="danger"
            disabled={moderating}
            onPress={async () => {
              setModerating(true);
              setModerationError(null);
              try {
                await deletePost(post.id);
                navigation.goBack();
              } catch (e: any) {
                setModerationError(e?.message ?? "Failed to delete post");
              } finally {
                setModerating(false);
              }
            }}
          />
        </View>
      ) : null}

      {!auth.isAuthenticated ? (
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            Login to like/vote and create comments.
          </Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Comments</Text>

      {auth.isAuthenticated ? (
        <View style={styles.compose}>
          <TextInput
            value={commentText}
            onChangeText={setCommentText}
            placeholder="Write a comment…"
            placeholderTextColor="#8A8A8A"
            style={[styles.input, rtlTextStyle()]}
          />
          <Button
            label="Send"
            onPress={async () => {
              if (!commentText.trim()) return;
              const c = await createComment(post.id, commentText.trim());
              setCommentText("");
              setComments((prev) => upsertCommentTree(prev, c as CommentNode));
            }}
            disabled={!commentText.trim()}
          />
        </View>
      ) : null}

      {replyTo ? (
        <View style={styles.compose}>
          <TextInput
            value={replyText}
            onChangeText={setReplyText}
            placeholder={`Reply to ${replyTo.username}…`}
            placeholderTextColor="#8A8A8A"
            style={[styles.input, rtlTextStyle()]}
          />
          <Button
            label="Reply"
            onPress={async () => {
              if (!replyText.trim()) return;
              const c = await replyToComment(
                replyTo.commentId,
                replyText.trim(),
              );
              setReplyText("");
              setReplyTo(null);
              setComments((prev) => upsertCommentTree(prev, c as CommentNode));
            }}
            disabled={!replyText.trim()}
          />
          <Button
            label="Cancel"
            variant="secondary"
            onPress={() => setReplyTo(null)}
          />
        </View>
      ) : null}

      <FlatList
        data={rootComments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.commentList}
        renderItem={({ item }) => (
          <CommentCard
            node={item}
            onReply={(commentId, username) =>
              setReplyTo({ commentId, username })
            }
            onLike={async (commentId, likedNow) => {
              if (!auth.isAuthenticated) return;
              const res = likedNow
                ? await unlikeComment(commentId)
                : await likeComment(commentId);
              setComments((prev) =>
                updateCommentMetrics(prev, {
                  commentId,
                  likeCount: res.likeCount,
                }),
              );
            }}
            onVote={async (commentId, value) => {
              if (!auth.isAuthenticated) return;
              const res =
                value === null
                  ? await clearCommentVote(commentId)
                  : await voteComment(commentId, value);
              setComments((prev) =>
                updateCommentMetrics(prev, {
                  commentId,
                  upVoteCount: res.upVoteCount,
                  downVoteCount: res.downVoteCount,
                }),
              );
            }}
            onEdit={async (commentId, body) => {
              if (!auth.isAuthenticated) return;
              setModerationError(null);
              try {
                const updated = await updateComment(commentId, body);
                setComments((prev) =>
                  upsertCommentTree(prev, updated as CommentNode),
                );
              } catch (e: any) {
                setModerationError(e?.message ?? "Failed to edit comment");
              }
            }}
            canModerate={canModerate}
            currentUserId={auth.user?.id ?? null}
            onDelete={async (commentId) => {
              if (!auth.isAuthenticated) return;
              setModerating(true);
              setModerationError(null);
              try {
                const res = await deleteComment(commentId);
                if (res.soft) {
                  setComments((prev) =>
                    patchCommentTree(prev, commentId, {
                      deleted: true,
                      body: "[deleted]",
                    }),
                  );
                } else {
                  setComments((prev) => removeCommentTree(prev, commentId));
                }
              } catch (e: any) {
                setModerationError(e?.message ?? "Failed to delete comment");
              } finally {
                setModerating(false);
              }
            }}
            depth={0}
            disabled={!auth.isAuthenticated}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>No comments yet.</Text>}
      />
    </Screen>
  );
}

function CommentCard({
  node,
  depth,
  onReply,
  onLike,
  onVote,
  onEdit,
  currentUserId,
  canModerate,
  onDelete,
  disabled,
}: {
  node: CommentNode;
  depth: number;
  onReply: (commentId: string, username: string) => void;
  onLike: (commentId: string, likedNow: boolean) => Promise<void>;
  onVote: (commentId: string, value: 1 | -1 | null) => Promise<void>;
  onEdit: (commentId: string, body: string) => Promise<void>;
  currentUserId: string | null;
  canModerate: boolean;
  onDelete: (commentId: string) => Promise<void>;
  disabled: boolean;
}) {
  const [liked, setLiked] = useState(false);
  const [vote, setVote] = useState<1 | -1 | null>(null);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(node.body ?? "");

  useEffect(() => {
    if (!editing) setEditText(node.body ?? "");
  }, [node.body, editing]);

  const authorId = node.author?.id ? String(node.author.id) : null;
  const canManage =
    canModerate ||
    (Boolean(currentUserId) && Boolean(authorId) && currentUserId === authorId);
  const isDeleted = Boolean(node.deleted);

  const indent = depth * 14;
  const indentStyle = rtl.isRTL
    ? { marginRight: indent }
    : { marginLeft: indent };
  const threadStyle =
    depth > 0 ? (rtl.isRTL ? styles.threadRtl : styles.threadLtr) : null;

  return (
    <View style={[styles.commentWrap, indentStyle]}>
      <View
        style={[
          styles.commentCard,
          threadStyle,
          isDeleted ? styles.commentCardDeleted : null,
        ]}
      >
        <View style={[styles.commentHeader, rtlRowStyle()]}>
          <View style={[styles.commentHeaderLeft, rtlRowStyle()]}>
            <Ionicons name="person-circle-outline" size={18} color="#64748B" />
            <Text style={styles.commentAuthor} numberOfLines={1}>
              {node.author?.username ?? "unknown"}
            </Text>
            {isDeleted ? <Text style={styles.deletedPill}>deleted</Text> : null}
          </View>

          <View style={[styles.scorePill, rtlRowStyle()]}>
            <Ionicons name="caret-up-outline" size={14} color="#64748B" />
            <Text style={styles.scoreText}>
              {(node.upVoteCount ?? 0) - (node.downVoteCount ?? 0)}
            </Text>
          </View>
        </View>

        {editing ? (
          <View style={styles.editBox}>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              placeholder="Edit comment..."
              placeholderTextColor="#94A3B8"
              style={[styles.editInput, rtlTextStyle()]}
              multiline
            />
            <View style={[styles.editActions, rtlRowStyle()]}>
              <Pressable
                onPress={async () => {
                  const next = editText.trim();
                  if (!next) return;
                  await onEdit(node.id, next);
                  setEditing(false);
                }}
                style={({ pressed }) => [
                  styles.smallBtn,
                  pressed ? styles.pressedLink : null,
                ]}
              >
                <Text style={styles.smallBtnText}>Save</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setEditing(false);
                  setEditText(node.body ?? "");
                }}
                style={({ pressed }) => [
                  styles.smallBtn,
                  styles.smallBtnGhost,
                  pressed ? styles.pressedLink : null,
                ]}
              >
                <Text style={[styles.smallBtnText, styles.smallBtnTextGhost]}>
                  Cancel
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Text
            style={[
              styles.commentBody,
              rtlTextStyle(),
              isDeleted ? styles.commentBodyDeleted : null,
            ]}
          >
            {node.body}
          </Text>
        )}

        <View style={[styles.commentMeta, rtlRowStyle()]}>
          <View style={[styles.metaMini, rtlRowStyle()]}>
            <Ionicons name="heart-outline" size={14} color="#64748B" />
            <Text style={styles.metricSmall}>{node.likeCount}</Text>
          </View>
          <View style={[styles.metaMini, rtlRowStyle()]}>
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={14}
              color="#64748B"
            />
            <Text style={styles.metricSmall}>{node.replyCount}</Text>
          </View>
        </View>

        <View style={[styles.commentActions, rtlRowStyle()]}>
          <Pressable
            disabled={disabled}
            onPress={async () => {
              await onLike(node.id, liked);
              setLiked((v) => !v);
            }}
            style={({ pressed }) => [
              styles.linkBtn,
              pressed ? styles.pressedLink : null,
              disabled ? styles.disabled : null,
            ]}
          >
            <Text style={styles.linkText}>{liked ? "Unlike" : "Like"}</Text>
          </Pressable>

          <Pressable
            disabled={disabled}
            onPress={async () => {
              const next = vote === 1 ? null : 1;
              await onVote(node.id, next);
              setVote(next);
            }}
            style={({ pressed }) => [
              styles.linkBtn,
              pressed ? styles.pressedLink : null,
              disabled ? styles.disabled : null,
            ]}
          >
            <Text style={styles.linkText}>
              {vote === 1 ? "Upvoted" : "Upvote"}
            </Text>
          </Pressable>

          <Pressable
            disabled={disabled}
            onPress={async () => {
              const next = vote === -1 ? null : -1;
              await onVote(node.id, next);
              setVote(next);
            }}
            style={({ pressed }) => [
              styles.linkBtn,
              pressed ? styles.pressedLink : null,
              disabled ? styles.disabled : null,
            ]}
          >
            <Text style={styles.linkText}>
              {vote === -1 ? "Downvoted" : "Downvote"}
            </Text>
          </Pressable>

          <Pressable
            disabled={disabled}
            onPress={() => onReply(node.id, node.author?.username ?? "user")}
            style={({ pressed }) => [
              styles.linkBtn,
              pressed ? styles.pressedLink : null,
              disabled ? styles.disabled : null,
            ]}
          >
            <Text style={styles.linkText}>Reply</Text>
          </Pressable>

          {canManage && !isDeleted ? (
            <Pressable
              disabled={disabled}
              onPress={() => setEditing(true)}
              style={({ pressed }) => [
                styles.linkBtn,
                pressed ? styles.pressedLink : null,
                disabled ? styles.disabled : null,
              ]}
            >
              <Text style={styles.linkText}>Edit</Text>
            </Pressable>
          ) : null}

          {canManage ? (
            <Pressable
              onPress={async () => {
                await onDelete(node.id);
              }}
              style={({ pressed }) => [
                styles.linkBtn,
                pressed ? styles.pressedLink : null,
              ]}
            >
              <Text style={[styles.linkText, styles.dangerText]}>Delete</Text>
            </Pressable>
          ) : null}
        </View>

        {node.replies?.length ? (
          <View style={styles.replyList}>
            {node.replies.map((r) => (
              <CommentCard
                key={r.id}
                node={r}
                depth={Math.min(4, depth + 1)}
                onReply={onReply}
                onLike={onLike}
                onVote={onVote}
                onEdit={onEdit}
                currentUserId={currentUserId}
                canModerate={canModerate}
                onDelete={onDelete}
                disabled={disabled}
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  postCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 14,
    backgroundColor: "white",
    gap: 10,
  },
  postBadges: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeCommunity: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
  badgeCategory: { backgroundColor: "#FFFBEB", borderColor: "#FDE68A" },
  badgeText: { fontWeight: "900" },
  badgeTextCommunity: { color: "#0B5FFF" },
  badgeTextCategory: { color: "#B45309" },

  title: { fontSize: 18, fontWeight: "900", color: "#0F172A" },
  byline: { color: "#64748B", fontWeight: "800" },
  body: { marginTop: 8, color: "#334155", lineHeight: 20, fontWeight: "700" },
  metrics: { marginTop: 10, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metricPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  metric: { color: "#475569", fontWeight: "900" },

  actions: { marginTop: 12, flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actionBtn: { minWidth: 110 },
  adminRow: { marginTop: 12 },
  errorText: { marginTop: 12, color: "#D92D20", fontWeight: "800" },
  notice: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFFBEB",
  },
  noticeText: { color: "#92400E", fontWeight: "700" },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 8,
    fontSize: 16,
    fontWeight: "900",
  },
  compose: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "white",
    color: "#0F172A",
    fontWeight: "800",
  },
  commentList: { gap: 12, paddingBottom: 24 },
  empty: { color: "#444", fontWeight: "700" },
  commentWrap: {},
  commentCard: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 12,
    backgroundColor: "white",
    gap: 10,
  },
  threadLtr: {
    borderLeftWidth: 2,
    borderLeftColor: "#E2E8F0",
    paddingLeft: 12,
  },
  threadRtl: {
    borderRightWidth: 2,
    borderRightColor: "#E2E8F0",
    paddingRight: 12,
  },
  commentCardDeleted: { backgroundColor: "#F8FAFC", borderColor: "#E2E8F0" },
  commentHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  commentHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  commentAuthor: { fontWeight: "900", color: "#0F172A", flexShrink: 1 },
  deletedPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    color: "#64748B",
    fontWeight: "900",
  },
  scorePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  scoreText: { fontWeight: "900", color: "#0F172A" },
  commentBody: { color: "#334155", fontWeight: "700", lineHeight: 20 },
  commentBodyDeleted: { color: "#64748B", fontStyle: "italic" },
  commentMeta: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metaMini: { flexDirection: "row", alignItems: "center", gap: 4 },
  metricSmall: { color: "#64748B", fontWeight: "900" },
  commentActions: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  linkBtn: { paddingVertical: 2 },
  pressedLink: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
  linkText: { color: "#0B5FFF", fontWeight: "900" },
  dangerText: { color: "#D92D20" },
  replyList: { gap: 10, marginTop: 8 },

  editBox: { gap: 10 },
  editInput: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 48,
    backgroundColor: "white",
    color: "#0F172A",
    fontWeight: "800",
    textAlignVertical: "top",
  },
  editActions: { flexDirection: "row", gap: 10 },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#0B5FFF",
    alignItems: "center",
    justifyContent: "center",
  },
  smallBtnGhost: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#0B5FFF",
  },
  smallBtnText: { color: "white", fontWeight: "900" },
  smallBtnTextGhost: { color: "#0B5FFF" },
});
