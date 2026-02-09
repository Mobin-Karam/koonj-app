import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { getCommunity } from "../../api/communities";
import { createPost } from "../../api/community";
import { Button } from "../../components/Button";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { TextField } from "../../components/TextField";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { CommunityStackParamList } from "../../navigation/types";
import type { CommunityGroup } from "../../types/api";
import { rtlRowStyle } from "../../ui/rtl";

type Props = NativeStackScreenProps<CommunityStackParamList, "CreatePost">;

export function CreatePostScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const communityId = route.params?.communityId;
  const communityName = route.params?.communityName;

  const {
    loading: communityLoading,
    error: communityError,
    value: communityValue,
    run: runCommunity,
  } = useAsync<{ community: CommunityGroup }>();
  const community = communityValue?.community ?? null;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topic, setTopic] = useState<string | null>(null);
  const [tags, setTags] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = auth.user?.role === "admin";

  const loadCommunity = useCallback(async () => {
    if (!auth.isAuthenticated) return;
    if (!communityId) return;
    await runCommunity(async () => {
      const c = await getCommunity(communityId);
      return { community: c };
    });
  }, [auth.isAuthenticated, communityId, runCommunity]);

  useEffect(() => {
    void loadCommunity();
  }, [loadCommunity]);

  const isFollowing = Boolean(community?.isFollowing);
  const canPost = Boolean(isAdmin || isFollowing);
  const topics = useMemo(() => community?.topics ?? [], [community?.topics]);

  if (!auth.isAuthenticated) {
    return (
      <Screen>
        <Text style={styles.note}>Login required to create posts.</Text>
      </Screen>
    );
  }

  if (!communityId) {
    return (
      <Screen>
        <Text style={styles.note}>
          Open a community first to create a post.
        </Text>
      </Screen>
    );
  }

  if (communityLoading && !communityValue)
    return <LoadingView label="Loading..." />;
  if (communityError && !communityValue)
    return <ErrorView message={communityError} onRetry={loadCommunity} />;

  if (!canPost) {
    return (
      <Screen>
        <Text style={styles.note}>Follow this community to create a post.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      {communityName ? (
        <View style={[styles.contextPill, rtlRowStyle()]}>
          <Ionicons name="people-outline" size={14} color="#0B5FFF" />
          <Text style={styles.contextText} numberOfLines={1}>
            Posting in {communityName}
          </Text>
        </View>
      ) : null}

      {topics.length ? (
        <View style={styles.topicsWrap}>
          <Text style={styles.topicsLabel}>Topic</Text>
          <View style={[styles.topicsRow, rtlRowStyle()]}>
            {topics.map((t) => (
              <Pressable
                key={t}
                onPress={() => setTopic((prev) => (prev === t ? null : t))}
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
          <Text style={styles.topicHint}>
            Pick one topic (optional). You can also add custom tags below.
          </Text>
        </View>
      ) : null}

      <TextField
        label="Title"
        value={title}
        onChangeText={setTitle}
        placeholder="What's on your mind?"
      />
      <TextField
        label="Body"
        value={body}
        onChangeText={setBody}
        placeholder="Write your post..."
        multiline
        style={styles.bodyField}
      />
      <TextField
        label="Tags (comma-separated)"
        value={tags}
        onChangeText={setTags}
        placeholder="tips, build, map1"
        autoCapitalize="none"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        label={loading ? "Posting..." : "Create Post"}
        disabled={loading || !title || !body}
        onPress={async () => {
          setLoading(true);
          setError(null);
          try {
            const tagList = tags
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean);

            const finalTags = Array.from(
              new Set([...(topic ? [topic] : []), ...tagList]),
            );

            await createPost({
              title,
              body,
              communityId: communityId ?? undefined,
              tags: finalTags.length ? finalTags : undefined,
            });
            navigation.goBack();
          } catch (e: any) {
            setError(e?.message ?? "Failed to create post");
          } finally {
            setLoading(false);
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  contextPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    marginBottom: 12,
  },
  contextText: { fontWeight: "900", color: "#0B5FFF" },

  bodyField: { minHeight: 120, textAlignVertical: "top" },
  error: { marginVertical: 10, color: "#D92D20", fontWeight: "700" },
  note: { fontWeight: "700", color: "#444" },

  topicsWrap: { marginBottom: 12, gap: 10 },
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
  topicHint: { color: "#64748B", fontWeight: "800" },
  pressed: { opacity: 0.95 },
});
