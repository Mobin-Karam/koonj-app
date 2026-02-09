import { Ionicons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { listMessages, sendMessage } from "../../api/dm";
import { ErrorView } from "../../components/ErrorView";
import { LoadingView } from "../../components/LoadingView";
import { Screen } from "../../components/Screen";
import { useAuth } from "../../context/AuthContext";
import { useAsync } from "../../hooks/useAsync";
import type { ProfileStackParamList } from "../../navigation/types";
import { connectDmSocket } from "../../realtime/dmSocket";
import type { DmMessage } from "../../types/api";
import { rtlRowStyle, rtlTextStyle } from "../../ui/rtl";
import { useAppTheme } from "../../ui/theme";

type Props = NativeStackScreenProps<ProfileStackParamList, "Chat">;

function uniqById(items: DmMessage[]) {
  const seen = new Set<string>();
  const out: DmMessage[] = [];
  for (const m of items) {
    if (seen.has(m.id)) continue;
    seen.add(m.id);
    out.push(m);
  }
  return out;
}

export function ChatScreen({ navigation, route }: Props) {
  const auth = useAuth();
  const { colors } = useAppTheme();
  const conversationId = route.params.conversationId;

  const listRef = useRef<FlatList<DmMessage>>(null);
  const { loading, error, value, setValue, run } = useAsync<{
    items: DmMessage[];
  }>();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      run(async () => {
        const data = await listMessages(conversationId, { page: 1, limit: 50 });
        return { items: data.items };
      }),
    [run, conversationId],
  );

  useEffect(() => {
    if (route.params.title)
      navigation.setOptions({ title: route.params.title });
  }, [navigation, route.params.title]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!auth.token) return;

    const socket = connectDmSocket(auth.token);

    const onCreated = (payload: any) => {
      if (!payload || payload.conversationId !== conversationId) return;
      const incoming: DmMessage = {
        id: String(payload.id),
        conversationId: String(payload.conversationId),
        sender: payload.sender?.id ? { id: String(payload.sender.id) } : null,
        recipient: payload.recipient?.id
          ? { id: String(payload.recipient.id) }
          : null,
        body: String(payload.body ?? "Start Chat..."),
        createdAt: String(payload.createdAt ?? new Date().toISOString()),
      };
      setValue((prev) => {
        const list = prev?.items ?? [];
        return { items: uniqById([...list, incoming]) };
      });
    };

    socket.on("dm.message.created", onCreated);
    return () => {
      socket.off("dm.message.created", onCreated);
    };
  }, [auth.token, conversationId, setValue]);

  const messages = useMemo(() => value?.items ?? [], [value]);

  if (!auth.isAuthenticated || !auth.user) {
    return (
      <Screen>
        <Text style={styles.note}>Login to chat.</Text>
      </Screen>
    );
  }

  if (loading && !value) return <LoadingView label="Loading chat..." />;
  if (error && !value) return <ErrorView message={error} onRetry={load} />;

  return (
    <Screen style={styles.screen}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() =>
          listRef.current?.scrollToEnd({ animated: true })
        }
        renderItem={({ item }) => {
          const mine = item.sender?.id === auth.user?.id;
          return (
            <View
              style={[
                styles.bubbleRow,
                mine ? styles.bubbleRowMine : styles.bubbleRowTheirs,
              ]}
            >
              <View
                style={[
                  styles.bubble,
                  mine
                    ? { backgroundColor: colors.primary }
                    : {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                ]}
              >
                <Text
                  style={[
                    styles.body,
                    { color: mine ? "white" : colors.text },
                    rtlTextStyle(),
                  ]}
                >
                  {item.body}
                </Text>
              </View>
            </View>
          );
        }}
      />

      {sendError ? (
        <View
          style={[
            styles.sendError,
            {
              backgroundColor: colors.dangerSoft,
              borderColor: colors.dangerBorder,
            },
          ]}
        >
          <Text style={[styles.sendErrorText, { color: colors.danger }]}>
            {sendError}
          </Text>
        </View>
      ) : null}

      <View
        style={[
          styles.composer,
          { borderTopColor: colors.border, backgroundColor: colors.surface2 },
          rtlRowStyle(),
        ]}
      >
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Write a message..."
          placeholderTextColor={colors.placeholder}
          style={[
            styles.input,
            {
              borderColor: colors.border,
              backgroundColor: colors.surface,
              color: colors.text,
            },
            rtlTextStyle(),
          ]}
          multiline
        />
        <Pressable
          disabled={sending || text.trim().length < 1}
          onPress={async () => {
            const body = text.trim();
            if (!body) return;
            setSending(true);
            setSendError(null);
            try {
              const msg = await sendMessage(conversationId, body);
              setText("");
              setValue((prev) => ({
                items: uniqById([...(prev?.items ?? []), msg]),
              }));
              listRef.current?.scrollToEnd({ animated: true });
            } catch (e: any) {
              setSendError(e?.message ?? "Failed to send message");
            } finally {
              setSending(false);
            }
          }}
          style={({ pressed }) => [
            styles.sendBtn,
            { backgroundColor: colors.primary },
            sending || text.trim().length < 1 ? styles.sendBtnDisabled : null,
            pressed ? styles.pressed : null,
          ]}
        >
          <Ionicons name="send" size={18} color="white" />
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0, paddingVertical: 0 },
  list: { paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10, gap: 10 },
  note: { color: "#475569", fontWeight: "700" },
  bubbleRow: { flexDirection: "row" },
  bubbleRowMine: { justifyContent: "flex-end" },
  bubbleRowTheirs: { justifyContent: "flex-start" },
  bubble: {
    maxWidth: "82%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleMine: { borderTopRightRadius: 6 },
  bubbleTheirs: { borderTopLeftRadius: 6 },
  body: { fontWeight: "800", lineHeight: 20 },

  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    backgroundColor: "#F6F7FB",
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontWeight: "800",
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: { opacity: 0.6 },
  pressed: { opacity: 0.92 },

  sendError: {
    marginHorizontal: 14,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  sendErrorText: { fontWeight: "800" },
});
