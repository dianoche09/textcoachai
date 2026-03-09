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
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";
import { PRACTICE_SCENES } from "@/constants/data";
import { streamResponse } from "@/lib/stream";
import { useUser } from "@/lib/user-context";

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
  const { incrementPractices } = useUser();
  const inputRef = useRef<TextInput>(null);

  const [selectedScene, setSelectedScene] = useState<typeof PRACTICE_SCENES[0] | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const hasCountedRef = useRef(false);

  const handleSelectScene = (scene: typeof PRACTICE_SCENES[0]) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedScene(scene);
    setMessages([]);
    hasCountedRef.current = false;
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

    try {
      const chatHistory = [
        ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: text },
      ];

      await streamResponse(
        "practice",
        { scenario: selectedScene.prompt, messages: chatHistory },
        (fullContent) => {
          if (!assistantAdded) {
            setShowTyping(false);
            setMessages((prev) => [...prev, { id: generateId(), role: "assistant", content: fullContent }]);
            assistantAdded = true;
          } else {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = { ...updated[updated.length - 1], content: fullContent };
              return updated;
            });
          }
        },
      );

      if (!hasCountedRef.current) {
        incrementPractices();
        hasCountedRef.current = true;
      }
    } catch {
      setShowTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: generateId(), role: "assistant", content: "Sorry, something went wrong. Try again." },
      ]);
    } finally {
      setIsStreaming(false);
      setShowTyping(false);
    }
  };

  const handleBack = () => {
    if (selectedScene) {
      setSelectedScene(null);
      setMessages([]);
    } else {
      router.back();
    }
  };

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  if (!selectedScene) {
    return (
      <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={Colors.text} />
          </Pressable>
          <Text style={styles.headerTitle}>Practice Mode</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.scenePicker}>
          <Text style={styles.scenePickerTitle}>Choose a scenario</Text>
          <Text style={styles.scenePickerSubtitle}>Practice texting in a realistic roleplay</Text>

          <View style={styles.sceneList}>
            {PRACTICE_SCENES.map((scene, i) => (
              <Pressable
                key={i}
                onPress={() => handleSelectScene(scene)}
                style={({ pressed }) => [
                  styles.sceneCard,
                  { backgroundColor: scene.bg, borderColor: scene.color + "20", opacity: pressed ? 0.85 : 1 },
                ]}
              >
                <View style={[styles.sceneIconWrap, { backgroundColor: scene.color + "15" }]}>
                  <Feather name={ICON_MAP[scene.icon] || "message-circle"} size={20} color={scene.color} />
                </View>
                <View style={styles.sceneInfo}>
                  <Text style={[styles.sceneLabel, { color: scene.color }]}>{scene.label}</Text>
                  <Text style={styles.scenePrompt} numberOfLines={1}>
                    Practice texting {scene.prompt}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={scene.color + "80"} />
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    );
  }

  const reversedMessages = [...messages].reverse();

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <View style={styles.header}>
        <Pressable onPress={handleBack} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{selectedScene.label}</Text>
          <Text style={styles.headerSub}>Practice Mode</Text>
        </View>
        <View style={{ width: 40 }} />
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
              <View style={[styles.emptyChatIcon, { backgroundColor: selectedScene.bg }]}>
                <Feather name="message-circle" size={28} color={selectedScene.color} />
              </View>
              <Text style={styles.emptyChatTitle}>Start the conversation</Text>
              <Text style={styles.emptyChatSub}>{"You're texting "}{selectedScene.prompt}</Text>
            </View>
          }
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={messages.length === 0 ? { flex: 1, justifyContent: "center" } : { paddingVertical: 12 }}
        />

        <View style={[styles.inputBar, { paddingBottom: insets.bottom + webBottom || 12 }]}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Type your message..."
            placeholderTextColor={Colors.text4}
            value={inputText}
            onChangeText={setInputText}
            multiline
            blurOnSubmit={false}
            editable={!isStreaming}
          />
          <Pressable
            onPress={() => {
              handleSend();
              inputRef.current?.focus();
            }}
            disabled={isStreaming || !inputText.trim()}
            style={[
              styles.sendBtn,
              { backgroundColor: inputText.trim() && !isStreaming ? Colors.indigo : Colors.border },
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
    </View>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
        <Text style={[styles.bubbleText, isUser ? styles.bubbleTextUser : styles.bubbleTextAssistant]}>
          {message.content}
        </Text>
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
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.card,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
  },
  headerSub: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.text3,
    marginTop: 1,
  },
  scenePicker: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  scenePickerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.text,
    letterSpacing: -0.3,
  },
  scenePickerSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.text3,
    marginTop: 4,
    marginBottom: 20,
  },
  sceneList: {
    gap: 10,
  },
  sceneCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  sceneIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sceneInfo: {
    flex: 1,
  },
  sceneLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  scenePrompt: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.text3,
    marginTop: 2,
  },
  emptyChat: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyChatIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  emptyChatTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
    marginBottom: 4,
  },
  emptyChatSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.text3,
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
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleUser: {
    backgroundColor: Colors.indigo,
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: Colors.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bubbleText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 21,
  },
  bubbleTextUser: {
    color: "#fff",
  },
  bubbleTextAssistant: {
    color: Colors.text,
  },
  typingDots: {
    fontSize: 20,
    color: Colors.text3,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    paddingTop: 10,
    gap: 10,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.bg,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.text,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
});
