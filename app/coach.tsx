import React, { useState } from "react";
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
import { callAI, tryParseJSON } from "@/lib/ai";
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

interface ScriptCard {
  tone: string;
  text: string;
  why: string;
}

const TONE_COLORS: Record<string, string> = {
  confident: "#A78BFA",
  empathetic: "#F472B6",
  witty: "#FBBF24",
  assertive: "#34D399",
};

const FALLBACK_SCRIPTS: ScriptCard[] = [
  {
    tone: "confident",
    text: "Hey, I've been thinking about what happened. I'd like to talk when you have a moment.",
    why: "Direct and self-assured. Shows you've processed your feelings and are ready for a mature conversation.",
  },
  {
    tone: "empathetic",
    text: "I imagine things have been hard lately. I'm here if you want to talk through it together.",
    why: "Centers their experience. Creates psychological safety that makes them more likely to open up.",
  },
  {
    tone: "witty",
    text: "So... apparently we're both too stubborn to text first. I'll be the bigger person. Hi 👋",
    why: "Breaks tension with light humor. Acknowledges the situation without making it heavy.",
  },
  {
    tone: "assertive",
    text: "I need us to address what happened. Can we find time to talk this week?",
    why: "Sets clear expectations. Shows you value resolution over avoidance, which builds respect.",
  },
];

const COACH_SYSTEM = `You are TextCoach, an expert AI texting coach. Given a social situation, generate 4 response scripts in genuinely different tones. Return ONLY valid JSON (no markdown, no backticks): {"scripts":[{"tone":"confident","text":"the actual message to send","why":"1-2 sentence psychology explanation"},{"tone":"empathetic","text":"...","why":"..."},{"tone":"witty","text":"...","why":"..."},{"tone":"assertive","text":"...","why":"..."}]}

Rules:
- Each script must be a complete, ready-to-send text message
- Tone must be reflected in word choice, not just stated
- "why" explains the psychology behind why this approach works
- Keep each text message 1-3 sentences, natural and human
- Never use placeholder text like [name] or [situation]`;

export default function CoachScreen() {
  const insets = useSafeAreaInsets();
  const { situationId, situationLabel, prefill } = useLocalSearchParams<{
    situationId: string;
    situationLabel: string;
    prefill?: string;
  }>();
  const { incrementScripts, consumeDailyUse, getRemainingUses, openPaywall, isPro } = useUser();
  const remaining = getRemainingUses("coach");
  const isLimited = remaining === 0 && !isPro;

  const [context, setContext] = useState(prefill || "");
  const [selectedTone, setSelectedTone] = useState("Confident");
  const [scripts, setScripts] = useState<ScriptCard[] | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const isCustom = situationId === "custom";

  const handleGenerate = async () => {
    if (isGenerating) return;
    if (isCustom && !context.trim()) return;
    if (!consumeDailyUse("coach")) return;

    setIsGenerating(true);
    setScripts(null);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const situation = isCustom
        ? context
        : `${situationLabel}${context ? `. Context: ${context}` : ""}`;
      const userMsg = `Situation: ${situation}\nPreferred tone: ${selectedTone}`;

      const raw = await callAI(COACH_SYSTEM, userMsg);

      if (raw) {
        const parsed = tryParseJSON<{ scripts: ScriptCard[] }>(raw);
        if (parsed?.scripts && Array.isArray(parsed.scripts) && parsed.scripts.length > 0) {
          setScripts(parsed.scripts);
          incrementScripts();
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return;
        }
      }
      setScripts(FALLBACK_SCRIPTS);
      incrementScripts();
    } catch {
      setScripts(FALLBACK_SCRIPTS);
    } finally {
      setIsGenerating(false);
    }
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
            <Text style={styles.headerSub}>AI Script Coach</Text>
          </View>
        </View>
      </View>

      <ScrollView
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

        <Text style={styles.sectionTitle}>Preferred tone</Text>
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
                <Text style={[styles.toneText, { color: isSelected ? tone.color : "rgba(255,255,255,0.4)" }]}>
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
          onPress={isLimited ? openPaywall : handleGenerate}
          disabled={isGenerating || (isCustom && !context.trim())}
          style={({ pressed }) => [
            styles.generateBtn,
            {
              opacity: isLimited
                ? 1
                : isGenerating || (isCustom && !context.trim())
                ? 0.5
                : pressed
                ? 0.9
                : 1,
            },
          ]}
        >
          <LinearGradient
            colors={
              isLimited
                ? ["rgba(244,63,94,0.6)", "rgba(225,29,72,0.6)"]
                : ["rgba(139,92,246,0.8)", "rgba(99,102,241,0.8)"]
            }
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

        {isGenerating && (
          <View style={styles.loadingCard}>
            <ActivityIndicator color="#A78BFA" size="large" />
            <Text style={styles.loadingText}>Crafting 4 scripts for you...</Text>
          </View>
        )}

        {scripts && scripts.map((script, idx) => {
          const toneColor = TONE_COLORS[script.tone.toLowerCase()] || "#A78BFA";
          return (
            <View key={idx} style={[styles.scriptCard, { borderLeftColor: toneColor + "60" }]}>
              <View style={[styles.toneBadge, { backgroundColor: toneColor + "20", borderColor: toneColor + "30" }]}>
                <Text style={[styles.toneBadgeText, { color: toneColor }]}>
                  {script.tone.toUpperCase()}
                </Text>
              </View>

              <Text style={styles.scriptText}>{script.text}</Text>

              <View style={styles.whyBox}>
                <View style={styles.whyHeader}>
                  <Feather name="info" size={11} color="rgba(255,255,255,0.3)" />
                  <Text style={styles.whyLabel}>WHY THIS WORKS</Text>
                </View>
                <Text style={styles.whyText}>{script.why}</Text>
              </View>

              <ShareBar text={script.text} />
            </View>
          );
        })}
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
  loadingCard: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.4)",
  },
  scriptCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderLeftWidth: 2,
    marginBottom: 12,
  },
  toneBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  toneBadgeText: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.8,
  },
  scriptText: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.9)",
    lineHeight: 24,
    marginBottom: 14,
  },
  whyBox: {
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  whyHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 5,
  },
  whyLabel: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 0.8,
  },
  whyText: {
    fontSize: 12.5,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.45)",
    lineHeight: 19,
  },
});
