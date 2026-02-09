import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { listPosts } from "../../api/community";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import { connectCommunitySocket } from "../../realtime/communitySocket";
import type { Post } from "../../types/api";

type Props = NativeStackScreenProps<CommunityStackParamList, "CommunityHome">;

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

export function CommunityFeedScreen({ navigation }: Props) {
  const auth = useAuth();
  const { loading, error, value, run } = useAsync<{ items: Post[] }>();
  const [posts, setPosts] = useState<Post[]>([]);

  const load = useCallback(
    () =>
      run(async () => {
        const data = await listPosts({ page: 1, limit: 50 });
        setPosts(data.items);
        return { items: data.items };
      }),
    [run],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => navigation.navigate("Messages")}
            style={styles.iconBtn}
          >
            <Text style={styles.headerBtnText}>💬</Text>
          </Pressable>
          {auth.isAuthenticated && auth.user?.role === "admin" ? (
            <Pressable
              onPress={() => navigation.navigate("CreatePost")}
              style={styles.headerBtn}
            >
              <Text style={styles.headerBtnText}>New</Text>
            </Pressable>
          ) : null}
        </View>
      ),
    });
  }, [navigation, auth.isAuthenticated, auth.user?.role]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const socket = connectCommunitySocket();

    const onPostCreated = (payload: Post) => {
      setPosts((prev) => {
        if (prev.some((p) => p.id === payload.id)) return prev;
        return [payload, ...prev];
      });
    };

    const onPostMetrics = (metrics: any) => {
      setPosts((prev) => prev.map((p) => mergeMetrics(p, metrics)));
    };

    socket.on("post.created", onPostCreated);
    socket.on("post.metrics.updated", onPostMetrics);

    return () => {
      socket.off("post.created", onPostCreated);
      socket.off("post.metrics.updated", onPostMetrics);
    };
  }, []);

  const list = useMemo(() => posts, [posts]);

  if (loading && !value) return <LoadingView label="Loading posts…" />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <Screen>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={load}
        refreshing={loading}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate("PostDetails", { postId: item.id })
            }
            style={({ pressed }) => [
              styles.card,
              pressed ? styles.pressed : null,
            ]}
          >
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body} numberOfLines={3}>
              {item.body}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.meta}>Views: {item.viewCount}</Text>
              <Text style={styles.meta}>Likes: {item.likeCount}</Text>
              <Text style={styles.meta}>
                ▲ {item.upVoteCount} ▼ {item.downVoteCount}
              </Text>
            </View>
            <Text style={styles.byline}>
              by {item.author?.username ?? "unknown"}
            </Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyBody}>
              Admins can create the first community post.
            </Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: "row", gap: 8, alignItems: "center" },
  iconBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
  },
  headerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#0B5FFF",
  },
  headerBtnText: { color: "white", fontWeight: "900" },
  list: { gap: 12, paddingBottom: 24 },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 14,
    backgroundColor: "white",
    gap: 8,
  },
  pressed: { opacity: 0.95 },
  title: { fontSize: 16, fontWeight: "900" },
  body: { color: "#333" },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  meta: { color: "#666", fontWeight: "700" },
  byline: { color: "#444", fontWeight: "700" },
  empty: { padding: 16, gap: 8 },
  emptyTitle: { fontWeight: "900" },
  emptyBody: { color: "#444" },
});
