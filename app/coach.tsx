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
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { TONES } from "@/constants/data";
import { streamResponse } from "@/lib/stream";
import { useUser, DAILY_LIMITS } from "@/lib/user-context";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";
import ShareBar from "@/components/ShareBar";

const TONE_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  zap: "zap",
  heart: "heart",
  star: "star",
  "trending-up": "trending-up",
};

export default function CoachScreen() {
  const insets = useSafeAreaInsets();
  const { situationId, situationLabel, prefill } = useLocalSearchParams<{
    situationId: string;
    situationLabel: string;
    prefill?: string;
  }>();
  const { incrementScripts, consumeDailyUse, getRemainingUses } = useUser();
  const remaining = getRemainingUses("coach");
  const isLimited = remaining === 0;

  const [context, setContext] = useState(prefill || "");
  const [selectedTone, setSelectedTone] = useState("Confident");
  const [result, setResult] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const isCustom = situationId === "custom";

  const handleGenerate = async () => {
    if (isGenerating) return;
    if (isCustom && !context.trim()) return;
    if (!consumeDailyUse("coach")) return;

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
    } catch {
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

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <DarkBackground>
      <View style={{ paddingTop: insets.top + webTop }}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="chevron-left" size={18} color="rgba(255,255,255,0.5)" />
          </Pressable>
          <IconGlass
            name={isCustom ? "edit-3" : "message-square"}
            color={isCustom ? "#8B5CF6" : "#F43F5E"}
            size={40}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>{situationLabel || "Custom"}</Text>
            <Text style={styles.headerSub}>AI Coach</Text>
          </View>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 + webBottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          style={styles.textArea}
          placeholder={isCustom ? "Describe what's happening..." : "Add context (optional)..."}
          placeholderTextColor="rgba(255,255,255,0.25)"
          multiline
          value={context}
          onChangeText={setContext}
          textAlignVertical="top"
        />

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
                    backgroundColor: isSelected ? tone.color + "30" : "rgba(255,255,255,0.04)",
                    borderColor: isSelected ? tone.color + "50" : "rgba(255,255,255,0.08)",
                  },
                ]}
              >
                <Feather
                  name={TONE_ICONS[tone.icon] || "zap"}
                  size={14}
                  color={isSelected ? tone.color : "rgba(255,255,255,0.4)"}
                />
                <Text
                  style={[styles.toneText, { color: isSelected ? tone.color : "rgba(255,255,255,0.4)" }]}
                >
                  {tone.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.usageRow}>
          <Text style={styles.usageText}>
            {isLimited ? "Daily limit reached" : `${remaining}/${DAILY_LIMITS.coach} free today`}
          </Text>
        </View>

        <Pressable
          onPress={isLimited ? undefined : handleGenerate}
          disabled={isGenerating || (isCustom && !context.trim()) || isLimited}
          style={({ pressed }) => [
            styles.generateBtn,
            isLimited && { opacity: 1 },
            { opacity: (isGenerating || (isCustom && !context.trim()) || isLimited) ? (isLimited ? 1 : 0.5) : pressed ? 0.9 : 1 },
          ]}
        >
          <LinearGradient
            colors={isLimited ? ["rgba(244,63,94,0.6)", "rgba(225,29,72,0.6)"] : ["rgba(139,92,246,0.8)", "rgba(99,102,241,0.8)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {isGenerating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : isLimited ? (
            <>
              <Feather name="shield" size={16} color="#fff" />
              <Text style={styles.generateText}>Upgrade to Unlock</Text>
            </>
          ) : (
            <>
              <Feather name="zap" size={16} color="#fff" />
              <Text style={styles.generateText}>Coach Me</Text>
            </>
          )}
        </Pressable>

        {(!!result || isGenerating) && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={styles.resultTitleRow}>
                <Feather name="message-square" size={14} color="#8B5CF6" />
                <Text style={styles.resultTitle}>YOUR SCRIPT</Text>
              </View>
              {!!result && !isGenerating && (
                <View style={styles.resultActions}>
                  <Pressable onPress={handleCopy} style={styles.actionBtn}>
                    <Feather name={copied ? "check" : "copy"} size={14} color={copied ? "#10B981" : "rgba(255,255,255,0.4)"} />
                  </Pressable>
                  <Pressable onPress={() => { setResult(""); handleGenerate(); }} style={styles.actionBtn}>
                    <Feather name="refresh-cw" size={14} color="rgba(255,255,255,0.4)" />
                  </Pressable>
                </View>
              )}
            </View>
            <Text style={styles.resultText}>{result || "Thinking..."}</Text>
            {!!result && !isGenerating && <ShareBar text={result} />}
          </View>
        )}
      </ScrollView>
    </DarkBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
  },
  headerSub: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  textArea: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    minHeight: 90,
    maxHeight: 150,
    marginBottom: 16,
    lineHeight: 22,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.5)",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  toneRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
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
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  usageRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  usageText: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
  },
  generateBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
    overflow: "hidden",
  },
  generateText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  resultCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderLeftWidth: 2,
    borderLeftColor: "rgba(139,92,246,0.4)",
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
    gap: 6,
  },
  resultTitle: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#8B5CF6",
    letterSpacing: 0.8,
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
    fontSize: 14.5,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 24,
  },
});
