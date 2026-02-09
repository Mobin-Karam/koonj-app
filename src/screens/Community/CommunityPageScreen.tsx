import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import {
  followCommunity,
  getCommunity,
  unfollowCommunity,
  updateCommunity,
} from "../../api/communities";
import { listPosts } from "../../api/community";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { PostCard } from "../../components/PostCard";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import { connectCommunitySocket } from "../../realtime/communitySocket";
import type { CommunityGroup, Post } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<CommunityStackParamList, "CommunityPage">;

function mergeMetrics(post: Post, metrics: any): Post {
  if (!metrics || metrics.postId !== post.id) return post;
  return {
    ...post,
    viewCount:
      typeof metrics.viewCount === "number"
        ? metrics.viewCount
        : post.viewCount,
    likeCount:
      typeof metrics.likeCount === "number"
        ? metrics.likeCount
        : post.likeCount,
    upVoteCount:
      typeof metrics.upVoteCount === "number"
        ? metrics.upVoteCount
        : post.upVoteCount,
    downVoteCount:
      typeof metrics.downVoteCount === "number"
        ? metrics.downVoteCount
        : post.downVoteCount,
  };
}

export function CommunityPageScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const communityId = route.params.communityId;
  const isAdmin = auth.isAuthenticated && auth.user?.role === "admin";

  const { loading, error, value, run } = useAsync<{
    community: CommunityGroup;
    posts: Post[];
  }>();
  const [community, setCommunity] = useState<CommunityGroup | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);

  const [editTopics, setEditTopics] = useState(false);
  const [topicsText, setTopicsText] = useState("");
  const [topicsSaving, setTopicsSaving] = useState(false);
  const [topicsError, setTopicsError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const [c, p] = await Promise.all([
          getCommunity(communityId),
          listPosts({
            communityId,
            page: 1,
            limit: 50,
            tag: topic ?? undefined,
          }),
        ]);
        setCommunity(c);
        setPosts(p.items);
        return { community: c, posts: p.items };
      }),
    [run, communityId, topic],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useLayoutEffect(() => {
    const canPost =
      auth.isAuthenticated && (isAdmin || Boolean(community?.isFollowing));
    navigation.setOptions({
      title: community?.name ?? "Community",
      headerRight: () =>
        canPost ? (
          <Pressable
            onPress={() =>
              navigation.navigate("CreatePost", {
                communityId,
                communityName: community?.name ?? undefined,
              })
            }
            style={styles.headerBtn}
          >
            <Text style={styles.headerBtnText}>New</Text>
          </Pressable>
        ) : null,
    });
  }, [
    navigation,
    auth.isAuthenticated,
    isAdmin,
    communityId,
    community?.name,
    community?.isFollowing,
  ]);

  useEffect(() => {
    const socket = connectCommunitySocket();

    const onPostCreated = (payload: Post) => {
      if (!payload) return;
      const pid = payload.community?.id ?? null;
      if (pid !== communityId) return;
      if (topic && !(payload.tags ?? []).includes(topic)) return;

      setPosts((prev) => {
        if (prev.some((p) => p.id === payload.id)) return prev;
        return [payload, ...prev];
      });
    };

    const onPostUpdated = (payload: Post) => {
      if (!payload) return;
      const pid = payload.community?.id ?? null;
      if (pid !== communityId) return;
      setPosts((prev) => {
        const matches = !topic || (payload.tags ?? []).includes(topic);
        if (!matches) return prev.filter((p) => p.id !== payload.id);
        return prev.map((p) =>
          p.id === payload.id ? { ...p, ...payload } : p,
        );
      });
    };

    const onPostDeleted = (payload: any) => {
      const postId = payload?.postId ? String(payload.postId) : null;
      if (!postId) return;
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    };

    const onPostMetrics = (metrics: any) => {
      setPosts((prev) => prev.map((p) => mergeMetrics(p, metrics)));
    };

    socket.on("post.created", onPostCreated);
    socket.on("post.updated", onPostUpdated);
    socket.on("post.deleted", onPostDeleted);
    socket.on("post.metrics.updated", onPostMetrics);

    return () => {
      socket.off("post.created", onPostCreated);
      socket.off("post.updated", onPostUpdated);
      socket.off("post.deleted", onPostDeleted);
      socket.off("post.metrics.updated", onPostMetrics);
    };
  }, [communityId, topic]);

  const list = useMemo(() => posts, [posts]);
  const isFollowing = Boolean(community?.isFollowing);
  const canPost = auth.isAuthenticated && (isAdmin || isFollowing);
  const topics = community?.topics ?? [];

  if (loading && !value) return <LoadingView label="Loading community..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;
  if (!community)
    return <ErrorView message="Community not found" onRetry={load} />;

  return (
    <Screen>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <Text style={[styles.heroTitle, rtlTextStyle()]}>
            {community.name}
          </Text>
          <View style={[styles.heroMeta, rtlRowStyle()]}>
            <View style={[styles.metaPill, rtlRowStyle()]}>
              <Ionicons name="link-outline" size={14} color="#0F172A" />
              <Text style={styles.metaText}>{community.slug}</Text>
            </View>
            <View style={[styles.metaPill, rtlRowStyle()]}>
              <Ionicons name="people-outline" size={14} color="#0F172A" />
              <Text style={styles.metaText}>
                {community.followerCount ?? 0} followers
              </Text>
            </View>
            <View style={[styles.metaPill, rtlRowStyle()]}>
              <Ionicons
                name="document-text-outline"
                size={14}
                color="#0F172A"
              />
              <Text style={styles.metaText}>
                {community.postCount ?? 0} posts
              </Text>
            </View>
          </View>
        </View>

        {community.description ? (
          <Text style={[styles.heroDesc, rtlTextStyle()]}>
            {community.description}
          </Text>
        ) : null}

        <View style={[styles.heroActions, rtlRowStyle()]}>
          <Button
            label={isFollowing ? "Unfollow" : "Follow"}
            variant={isFollowing ? "secondary" : "primary"}
            disabled={!auth.isAuthenticated}
            onPress={async () => {
              if (!auth.isAuthenticated) return;
              setActionError(null);
              try {
                if (isFollowing) await unfollowCommunity(community.id);
                else await followCommunity(community.id);
                setCommunity((prev) =>
                  prev
                    ? {
                        ...prev,
                        isFollowing: !isFollowing,
                        followerCount: Math.max(
                          0,
                          (prev.followerCount ?? 0) + (!isFollowing ? 1 : -1),
                        ),
                      }
                    : prev,
                );
              } catch (e: any) {
                setActionError(e?.message ?? "Failed to update follow");
              }
            }}
          />

          {canPost ? (
            <Button
              label="New Post"
              variant="secondary"
              onPress={() =>
                navigation.navigate("CreatePost", {
                  communityId,
                  communityName: community.name,
                })
              }
            />
          ) : null}

          <Button
            label="Events"
            variant="secondary"
            onPress={() =>
              navigation.navigate("CommunityEvents", {
                communityId,
                communityName: community.name,
              })
            }
          />
          <Button
            label="Polls"
            variant="secondary"
            onPress={() =>
              navigation.navigate("CommunityPolls", {
                communityId,
                communityName: community.name,
              })
            }
          />
        </View>

        {!auth.isAuthenticated ? (
          <Text style={styles.loginNote}>
            Login to follow communities and vote/comment.
          </Text>
        ) : null}
        {auth.isAuthenticated && !canPost ? (
          <Text style={styles.loginNote}>
            Follow this community to create posts.
          </Text>
        ) : null}

        {topics.length ? (
          <View style={styles.topicsWrap}>
            <Text style={styles.topicsLabel}>Topics</Text>
            <View style={[styles.topicsRow, rtlRowStyle()]}>
              <Pressable
                onPress={() => setTopic(null)}
                style={({ pressed }) => [
                  styles.topicChip,
                  !topic ? styles.topicChipActive : null,
                  pressed ? styles.pressed : null,
                ]}
              >
                <Text
                  style={[
                    styles.topicText,
                    !topic ? styles.topicTextActive : null,
                  ]}
                >
                  All
                </Text>
              </Pressable>
              {topics.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setTopic(t)}
                  style={({ pressed }) => [
                    styles.topicChip,
                    topic === t ? styles.topicChipActive : null,
                    pressed ? styles.pressed : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.topicText,
                      topic === t ? styles.topicTextActive : null,
                    ]}
                    numberOfLines={1}
                  >
                    {t}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {isAdmin ? (
          <View style={styles.adminTopics}>
            <Pressable
              onPress={() => {
                setTopicsError(null);
                setEditTopics((v) => !v);
                setTopicsText((community.topics ?? []).join(", "));
              }}
              style={({ pressed }) => [
                styles.adminTopicsToggle,
                pressed ? styles.pressed : null,
              ]}
            >
              <Ionicons name="pricetags-outline" size={16} color="#0B5FFF" />
              <Text style={styles.adminTopicsToggleText}>
                {editTopics ? "Hide Topics" : "Edit Topics"}
              </Text>
            </Pressable>

            {editTopics ? (
              <View style={styles.adminTopicsForm}>
                <TextField
                  label="Topics (comma-separated)"
                  value={topicsText}
                  onChangeText={setTopicsText}
                  placeholder="tips, events, maps"
                  autoCapitalize="none"
                />
                {topicsError ? (
                  <Text style={styles.error}>{topicsError}</Text>
                ) : null}
                <Button
                  label={topicsSaving ? "Saving..." : "Save Topics"}
                  disabled={topicsSaving}
                  onPress={async () => {
                    setTopicsSaving(true);
                    setTopicsError(null);
                    try {
                      const nextTopics = topicsText
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean);
                      const updated = await updateCommunity(community.id, {
                        topics: nextTopics,
                      });
                      setCommunity((prev) =>
                        prev ? { ...prev, ...updated } : prev,
                      );
                      setEditTopics(false);
                    } catch (e: any) {
                      setTopicsError(e?.message ?? "Failed to update topics");
                    } finally {
                      setTopicsSaving(false);
                    }
                  }}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
      </View>

      <FlatList
        data={list}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        onRefresh={load}
        refreshing={loading}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() =>
              navigation.navigate("PostDetails", { postId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyBody}>
              {canPost
                ? "Create the first post using the New button."
                : "Check back soon."}
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#0B5FFF",
  },
  headerBtnText: { color: "white", fontWeight: "900" },

  hero: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "white",
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  heroTop: { gap: 8 },
  heroTitle: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  heroMeta: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  metaText: { fontWeight: "900", color: "#0F172A" },
  heroDesc: { color: "#475569", fontWeight: "700", lineHeight: 20 },

  heroActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 2,
  },
  loginNote: { color: "#64748B", fontWeight: "800" },
  error: { color: "#B42318", fontWeight: "800" },
  pressed: { opacity: 0.95 },

  topicsWrap: { gap: 10, marginTop: 6 },
  topicsLabel: { fontWeight: "900", color: "#0F172A" },
  topicsRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  topicChip: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "white",
  },
  topicChipActive: { borderColor: "#0B5FFF", backgroundColor: "#EFF6FF" },
  topicText: { fontWeight: "900", color: "#0F172A", maxWidth: 160 },
  topicTextActive: { color: "#0B5FFF" },

  adminTopics: { marginTop: 6, gap: 10 },
  adminTopicsToggle: { flexDirection: "row", alignItems: "center", gap: 8 },
  adminTopicsToggleText: { fontWeight: "900", color: "#0B5FFF" },
  adminTopicsForm: { gap: 10 },

  list: { gap: 12, paddingTop: 12, paddingBottom: 24 },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900", color: "#0F172A" },
  emptyBody: { color: "#475569", fontWeight: "700" },
});
