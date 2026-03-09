import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { PRACTICE_SCENES } from "@/constants/data";
import { streamResponse } from "@/lib/stream";
import { tryParseJSON } from "@/lib/ai";
import { useUser, DAILY_LIMITS } from "@/lib/user-context";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

let messageCounter = 0;
function generateId(): string {
  messageCounter++;
  return `msg-${Date.now()}-${messageCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

const ICON_MAP: Record<string, keyof typeof Feather.glyphMap> = {
  "dollar-sign": "dollar-sign",
  heart: "heart",
  shield: "shield",
  coffee: "coffee",
  "book-open": "book-open",
};

export default function PracticeScreen() {
  const insets = useSafeAreaInsets();
  const { incrementPractices, consumeDailyUse, getRemainingUses, openPaywall, isPro } = useUser();
  const remaining = getRemainingUses("practice");
  const isLimited = remaining === 0 && !isPro;
  const inputRef = useRef<TextInput>(null);

  const [selectedScene, setSelectedScene] = useState<typeof PRACTICE_SCENES[0] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const hasCountedRef = useRef(false);
  const [customPrompt, setCustomPrompt] = useState("");
  const [feedback, setFeedback] = useState<{
    overall: string;
    strengths: string[];
    improvements: string[];
    score: number;
  } | null>(null);

  const handleSelectScene = (scene: typeof PRACTICE_SCENES[0]) => {
    if (!consumeDailyUse("practice")) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedScene(scene);
    setMessages([]);
    setFeedback(null);
    hasCountedRef.current = false;
    startSession(scene);
  };

  const startSession = async (scene: typeof PRACTICE_SCENES[0]) => {
    setIsStreaming(true);
    setShowTyping(true);
    const openingMsgId = generateId();
    let added = false;
    try {
      const fullContent = await streamResponse(
        "practice",
        { scenario: scene.prompt, messages: [] },
        (content) => {
          if (!added) {
            setShowTyping(false);
            setMessages([{ id: openingMsgId, role: "assistant", content }]);
            added = true;
          } else {
            setMessages((prev) => {
              const updated = [...prev];
              const idx = updated.findIndex((m) => m.id === openingMsgId);
              if (idx !== -1) updated[idx] = { ...updated[idx], content };
              return updated;
            });
          }
        },
      );
      const parsed = tryParseJSON<{ feedback: boolean }>(fullContent);
      if (parsed?.feedback === true) {
        setMessages([]);
        setFeedback(parsed as any);
      }
    } catch {
      setShowTyping(false);
      setMessages([{ id: generateId(), role: "assistant", content: "Hey, ready when you are." }]);
    } finally {
      setIsStreaming(false);
      setShowTyping(false);
    }
  };

  const handleSend = async () => {
    if (isStreaming || !inputText.trim() || !selectedScene) return;

    const text = inputText.trim();
    setInputText("");

    const currentMessages = [...messages];
    const userMessage: Message = { id: generateId(), role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setIsStreaming(true);
    setShowTyping(true);

    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    let assistantAdded = false;
    let streamingMsgId = generateId();

    try {
      const chatHistory = [
        ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: text },
      ];

      const fullContent = await streamResponse(
        "practice",
        { scenario: selectedScene.prompt, messages: chatHistory },
        (content) => {
          if (!assistantAdded) {
            setShowTyping(false);
            setMessages((prev) => [...prev, { id: streamingMsgId, role: "assistant", content }]);
            assistantAdded = true;
          } else {
            setMessages((prev) => {
              const updated = [...prev];
              const lastIdx = updated.length - 1;
              if (updated[lastIdx]?.id === streamingMsgId) {
                updated[lastIdx] = { ...updated[lastIdx], content };
              }
              return updated;
            });
          }
        },
      );

      const parsed = tryParseJSON<{ feedback: boolean; overall: string; strengths: string[]; improvements: string[]; score: number }>(fullContent);
      if (parsed?.feedback === true) {
        setMessages((prev) => prev.filter((m) => m.id !== streamingMsgId));
        setFeedback({
          overall: parsed.overall,
          strengths: parsed.strengths || [],
          improvements: parsed.improvements || [],
          score: parsed.score || 70,
        });
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      if (!hasCountedRef.current) {
        incrementPractices();
        hasCountedRef.current = true;
      }
    } catch {
      setShowTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: generateId(), role: "assistant", content: "AI unavailable — please try again." },
      ]);
    } finally {
      setIsStreaming(false);
      setShowTyping(false);
    }
  };

  const handleEnd = () => {
    setSelectedScene(null);
    setMessages([]);
    setFeedback(null);
    setCustomPrompt("");
  };

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  if (!selectedScene) {
    return (
      <DarkBackground>
        <View style={[styles.sceneContent, { paddingTop: insets.top + webTop + 14, paddingBottom: 100 }]}>
          <View style={styles.titleRow}>
            <IconGlass name="message-circle" color="#F59E0B" size={40} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Practice Mode</Text>
              <Text style={styles.subtitle}>Rehearse before the real thing</Text>
            </View>
            <Text style={styles.usageText}>
              {isLimited ? "Limit reached" : `${remaining}/${DAILY_LIMITS.practice} free`}
            </Text>
          </View>

          <View style={styles.sceneList}>
            {PRACTICE_SCENES.map((scene, i) => (
              <Pressable
                key={scene.label}
                onPress={() => isLimited ? openPaywall() : handleSelectScene(scene)}
                style={({ pressed }) => [styles.sceneCard, { opacity: pressed ? 0.8 : 1 }]}
              >
                <IconGlass name={ICON_MAP[scene.icon] || "message-circle"} color={scene.color} size={42} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sceneLabel}>{scene.label}</Text>
                  <Text style={styles.scenePrompt}>Tap to practice</Text>
                </View>
                <Feather name="arrow-right" size={16} color="rgba(255,255,255,0.15)" />
              </Pressable>
            ))}
          </View>

          <TextInput
            style={styles.customInput}
            placeholder="Or describe your own..."
            placeholderTextColor="rgba(255,255,255,0.25)"
            multiline
            numberOfLines={2}
            value={customPrompt}
            onChangeText={setCustomPrompt}
          />
          <Pressable
            onPress={() => isLimited ? openPaywall() : customPrompt.trim() && handleSelectScene({ icon: "message-circle", label: "Custom", prompt: customPrompt.trim(), color: "#F59E0B" })}
            disabled={!isLimited && !customPrompt.trim()}
            style={({ pressed }) => [styles.startBtn, { opacity: (!customPrompt.trim() && !isLimited) ? 0.5 : pressed ? 0.9 : 1 }]}
          >
            <LinearGradient
              colors={isLimited ? ["rgba(244,63,94,0.6)", "rgba(225,29,72,0.6)"] : ["rgba(245,158,11,0.7)", "rgba(234,88,12,0.7)"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {isLimited ? (
              <>
                <Feather name="shield" size={16} color="#fff" />
                <Text style={styles.startBtnText}>Upgrade to Unlock</Text>
              </>
            ) : (
              <>
                <Feather name="message-circle" size={16} color="#fff" />
                <Text style={styles.startBtnText}>Start Custom</Text>
              </>
            )}
          </Pressable>
        </View>
      </DarkBackground>
    );
  }

  const reversedMessages = [...messages].reverse();

  return (
    <DarkBackground>
      <View style={{ paddingTop: insets.top + webTop }}>
        <View style={styles.chatHeader}>
          <View style={styles.chatHeaderLeft}>
            <Feather name="message-circle" size={18} color="#F59E0B" />
            <Text style={styles.chatHeaderTitle}>Practice</Text>
          </View>
          <Pressable onPress={handleEnd} style={styles.endBtn}>
            <Feather name="x" size={12} color="#F43F5E" />
            <Text style={styles.endBtnText}>End</Text>
          </Pressable>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={0}>
        <FlatList
          data={reversedMessages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          inverted={messages.length > 0}
          ListHeaderComponent={showTyping ? <TypingIndicator /> : null}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <IconGlass name="message-circle" color={selectedScene.color} size={56} />
              <Text style={styles.emptyChatTitle}>Start the conversation</Text>
              <Text style={styles.emptyChatSub}>{"You're texting "}{selectedScene.prompt}</Text>
            </View>
          }
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={messages.length === 0 ? { flex: 1, justifyContent: "center" } : { paddingVertical: 12 }}
        />

        {feedback && (
          <View style={styles.feedbackCard}>
            <LinearGradient
              colors={["rgba(139,92,246,0.12)", "rgba(6,182,212,0.06)"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View style={styles.feedbackHeader}>
              <View style={styles.feedbackScoreBadge}>
                <Text style={styles.feedbackScoreNum}>{feedback.score}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.feedbackTitle}>Session Complete</Text>
                <Text style={styles.feedbackOverall}>{feedback.overall}</Text>
              </View>
            </View>
            {feedback.strengths.length > 0 && (
              <View style={styles.feedbackRow}>
                <Feather name="check-circle" size={12} color="#34D399" />
                <Text style={[styles.feedbackLabel, { color: "#34D399" }]}>
                  {feedback.strengths.join(" · ")}
                </Text>
              </View>
            )}
            {feedback.improvements.length > 0 && (
              <View style={styles.feedbackRow}>
                <Feather name="arrow-up-circle" size={12} color="#FBBF24" />
                <Text style={[styles.feedbackLabel, { color: "#FBBF24" }]}>
                  {feedback.improvements.join(" · ")}
                </Text>
              </View>
            )}
            <Pressable onPress={handleEnd} style={styles.feedbackEndBtn}>
              <Text style={styles.feedbackEndText}>New Session</Text>
            </Pressable>
          </View>
        )}

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + webBottom || 12 }]}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Type your response..."
            placeholderTextColor="rgba(255,255,255,0.25)"
            value={inputText}
            onChangeText={setInputText}
            multiline
            blurOnSubmit={false}
            editable={!isStreaming && !feedback}
          />
          <Pressable
            onPress={() => {
              handleSend();
              inputRef.current?.focus();
            }}
            disabled={isStreaming || !inputText.trim() || !!feedback}
            style={[
              styles.sendBtn,
              { backgroundColor: inputText.trim() && !isStreaming && !feedback ? "rgba(139,92,246,0.6)" : "rgba(255,255,255,0.06)" },
            ]}
          >
            {isStreaming ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Feather name="send" size={18} color="#fff" />
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </DarkBackground>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
        <Text style={styles.bubbleText}>{message.content}</Text>
      </View>
    </View>
  );
}

function TypingIndicator() {
  return (
    <View style={[styles.bubbleRow, styles.bubbleRowAssistant]}>
      <View style={[styles.bubble, styles.bubbleAssistant]}>
        <Text style={styles.typingDots}>...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sceneContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
  },
  subtitle: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
  },
  sceneList: {
    gap: 8,
  },
  sceneCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  sceneLabel: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.85)",
  },
  scenePrompt: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
  },
  customInput: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginTop: 14,
    marginBottom: 10,
    minHeight: 50,
  },
  usageText: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
    alignSelf: "flex-end",
  },
  startBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    overflow: "hidden",
  },
  startBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  chatHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  chatHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chatHeaderTitle: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
  },
  endBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "rgba(244,63,94,0.1)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.15)",
  },
  endBtnText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "#F43F5E",
  },
  emptyChat: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    gap: 12,
  },
  emptyChatTitle: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "#F0EEFF",
  },
  emptyChatSub: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
    textAlign: "center",
  },
  bubbleRow: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  bubbleRowUser: {
    alignItems: "flex-end",
  },
  bubbleRowAssistant: {
    alignItems: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 20,
  },
  bubbleUser: {
    backgroundColor: "rgba(139,92,246,0.5)",
    borderBottomRightRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.3)",
  },
  bubbleAssistant: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  bubbleText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#fff",
    lineHeight: 21,
  },
  typingDots: {
    fontSize: 20,
    color: "rgba(255,255,255,0.4)",
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 2,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.05)",
  },
  input: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#fff",
    maxHeight: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackCard: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.2)",
    overflow: "hidden",
    gap: 8,
  },
  feedbackHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  feedbackScoreBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(139,92,246,0.25)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.3)",
  },
  feedbackScoreNum: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "#A78BFA",
  },
  feedbackTitle: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#A78BFA",
    letterSpacing: 0.3,
    marginBottom: 3,
  },
  feedbackOverall: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.6)",
    lineHeight: 17,
  },
  feedbackRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  feedbackLabel: {
    flex: 1,
    fontSize: 11.5,
    fontFamily: "PlusJakartaSans_400Regular",
    lineHeight: 16,
  },
  feedbackEndBtn: {
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "rgba(139,92,246,0.2)",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.3)",
    marginTop: 4,
  },
  feedbackEndText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "#A78BFA",
  },
});
