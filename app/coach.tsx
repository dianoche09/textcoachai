import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";
import { TONES } from "@/constants/data";
import { streamResponse } from "@/lib/stream";
import { useUser } from "@/lib/user-context";

export default function CoachScreen() {
  const insets = useSafeAreaInsets();
  const { situationId, situationLabel } = useLocalSearchParams<{ situationId: string; situationLabel: string }>();
  const { incrementScripts } = useUser();

  const [context, setContext] = useState("");
  const [selectedTone, setSelectedTone] = useState("Confident");
  const [result, setResult] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const isCustom = situationId === "custom";

  const handleGenerate = async () => {
    if (isGenerating) return;
    if (isCustom && !context.trim()) return;

    setIsGenerating(true);
    setResult("");
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const situation = isCustom ? context : `${situationLabel}${context ? `. Context: ${context}` : ""}`;
      await streamResponse("coach", { situation, context: isCustom ? "" : context, tone: selectedTone }, (text) => {
        setResult(text);
      });
      incrementScripts();
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      setResult("Something went wrong. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(result);
      } else {
        const Clipboard = await import("expo-clipboard");
        await Clipboard.setStringAsync(result);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleRegenerate = () => {
    setResult("");
    handleGenerate();
  };

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>{situationLabel || "Coach"}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 + webBottom }]}
        keyboardShouldPersistTaps="handled"
      >
        {isCustom ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Describe your situation</Text>
            <TextInput
              style={styles.textArea}
              placeholder="e.g., I need to tell my landlord about a leak without sounding demanding..."
              placeholderTextColor={Colors.text4}
              multiline
              value={context}
              onChangeText={setContext}
              textAlignVertical="top"
            />
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add context (optional)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Any details to make the message more personal..."
              placeholderTextColor={Colors.text4}
              multiline
              value={context}
              onChangeText={setContext}
              textAlignVertical="top"
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Choose a tone</Text>
          <View style={styles.toneRow}>
            {TONES.map((tone) => {
              const isSelected = selectedTone === tone.label;
              return (
                <Pressable
                  key={tone.label}
                  onPress={() => {
                    setSelectedTone(tone.label);
                    if (Platform.OS !== "web") Haptics.selectionAsync();
                  }}
                  style={[
                    styles.toneChip,
                    {
                      backgroundColor: isSelected ? tone.color : tone.bg,
                      borderColor: isSelected ? tone.color : tone.color + "30",
                    },
                  ]}
                >
                  <Feather
                    name={tone.icon as keyof typeof Feather.glyphMap}
                    size={14}
                    color={isSelected ? "#fff" : tone.color}
                  />
                  <Text style={[styles.toneText, { color: isSelected ? "#fff" : tone.color }]}>
                    {tone.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Pressable
          onPress={handleGenerate}
          disabled={isGenerating || (isCustom && !context.trim())}
          style={({ pressed }) => [
            styles.generateBtn,
            {
              opacity: (isGenerating || (isCustom && !context.trim())) ? 0.6 : pressed ? 0.9 : 1,
            },
          ]}
        >
          {isGenerating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="zap" size={18} color="#fff" />
              <Text style={styles.generateText}>Generate Script</Text>
            </>
          )}
        </Pressable>

        {(!!result || isGenerating) && (
          <Animated.View entering={Platform.OS !== "web" ? FadeInDown.duration(300) : undefined} style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.resultTitleRow}>
                <Feather name="message-square" size={16} color={Colors.indigo} />
                <Text style={styles.resultTitle}>Your Script</Text>
              </View>
              {!!result && !isGenerating && (
                <View style={styles.resultActions}>
                  <Pressable onPress={handleCopy} style={styles.actionBtn}>
                    <Feather name={copied ? "check" : "copy"} size={16} color={copied ? Colors.emerald : Colors.text3} />
                  </Pressable>
                  <Pressable onPress={handleRegenerate} style={styles.actionBtn}>
                    <Feather name="refresh-cw" size={16} color={Colors.text3} />
                  </Pressable>
                </View>
              )}
            </View>
            <Text style={styles.resultText}>{result || "Thinking..."}</Text>
            {copied && (
              <Animated.View entering={Platform.OS !== "web" ? FadeIn.duration(200) : undefined} style={styles.copiedBadge}>
                <Feather name="check" size={12} color={Colors.emerald} />
                <Text style={styles.copiedText}>Copied to clipboard</Text>
              </Animated.View>
            )}
          </Animated.View>
        )}
      </ScrollView>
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
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
    marginBottom: 10,
  },
  textArea: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 90,
    maxHeight: 150,
  },
  toneRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  toneChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  toneText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  generateBtn: {
    backgroundColor: Colors.indigo,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  generateText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.indigo + "20",
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  resultTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  resultTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.indigo,
  },
  resultActions: {
    flexDirection: "row",
    gap: 4,
  },
  actionBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  resultText: {
    fontSize: 16,
    fontFamily: "Inter_500Medium",
    color: Colors.text,
    lineHeight: 24,
  },
  copiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: Colors.emeraldS,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  copiedText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.emerald,
  },
});
