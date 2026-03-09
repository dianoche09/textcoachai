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
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { callAI, tryParseJSON } from "@/lib/ai";
import { useUser, DAILY_LIMITS } from "@/lib/user-context";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";
import ShareBar from "@/components/ShareBar";

interface AnalysisResult {
  vibe: string;
  tone: string;
  red_flags: string[];
  green_flags: string[];
  subtext: string;
  power: string;
  next_move: string;
  score: number;
  replies: Array<{ label: string; text: string }>;
}

const ANALYZE_SYSTEM = `You are TextCoach's conversation analyzer. Analyze the pasted text conversation and return ONLY valid JSON (no markdown, no backticks): {"vibe":"one sentence about overall emotional vibe","tone":"analysis of communication style and energy","red_flags":["max 3 concerning patterns, empty array if none"],"green_flags":["max 3 positive signals, empty array if none"],"subtext":"what's really being communicated between the lines","power":"who has the upper hand and why","next_move":"specific actionable advice for what to do next","score":75,"replies":[{"label":"Safe","text":"a measured response that maintains the relationship"},{"label":"Bold","text":"a more direct assertive response"}]}

Rules:
- score is 0-100 representing how healthy/positive this conversation is
- Be direct and insightful, not generic
- red_flags and green_flags must be arrays (can be empty)
- replies must contain exactly 2 objects with label and text`;

const FALLBACK: AnalysisResult = {
  vibe: "The conversation has an uncertain, slightly tense energy.",
  tone: "Guarded and somewhat indirect — emotions are present but not fully expressed.",
  red_flags: ["Short responses suggest disengagement", "Lack of follow-up questions"],
  green_flags: ["Responding at all shows interest", "No hostility present"],
  subtext: "They may be unsure how to proceed but haven't given up.",
  power: "Slightly unclear — whoever reaches out first will likely shift the dynamic.",
  next_move: "Send a warm, low-pressure message that opens the door without demanding a response.",
  score: 60,
  replies: [
    {
      label: "Safe",
      text: "Hey, just wanted to check in. Hope you're doing well 😊",
    },
    {
      label: "Bold",
      text: "I feel like there's something unsaid between us. Can we talk?",
    },
  ],
};

function ScoreRing({ score }: { score: number }) {
  const color = score >= 70 ? "#34D399" : score >= 40 ? "#FBBF24" : "#F87171";
  return (
    <View style={[scoreStyles.ring, { borderColor: color + "50" }]}>
      <LinearGradient
        colors={[color + "20", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Text style={[scoreStyles.number, { color }]}>{score}</Text>
      <Text style={scoreStyles.label}>/ 100</Text>
    </View>
  );
}

const scoreStyles = StyleSheet.create({
  ring: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  number: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    lineHeight: 26,
  },
  label: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
    lineHeight: 12,
  },
});

export default function AnalyzeScreen() {
  const insets = useSafeAreaInsets();
  const { incrementAnalyzes, consumeDailyUse, getRemainingUses, openPaywall, isPro } = useUser();
  const remaining = getRemainingUses("analyze");
  const isLimited = remaining === 0 && !isPro;

  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (isAnalyzing || !text.trim()) return;
    if (!consumeDailyUse("analyze")) return;

    setIsAnalyzing(true);
    setAnalysis(null);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const raw = await callAI(ANALYZE_SYSTEM, `Analyze this conversation: "${text.trim()}"`);

      if (raw) {
        const parsed = tryParseJSON<AnalysisResult>(raw);
        if (parsed?.vibe) {
          setAnalysis(parsed);
          incrementAnalyzes();
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          return;
        }
      }
      setAnalysis(FALLBACK);
      incrementAnalyzes();
    } catch {
      setAnalysis(FALLBACK);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <DarkBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTop + 14, paddingBottom: 100 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.titleRow}>
          <IconGlass name="clipboard" color="#0EA5E9" size={40} />
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Analyze a Text</Text>
            <Text style={styles.subtitle}>{"Paste a conversation. I'll read between the lines."}</Text>
          </View>
        </View>

        <TextInput
          style={styles.textArea}
          placeholder={"Paste the conversation...\n\nMe: Hey how was your weekend?\nThem: good"}
          placeholderTextColor="rgba(255,255,255,0.25)"
          multiline
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
        />

        <View style={styles.usageRow}>
          <Text style={styles.usageText}>
            {isLimited ? "Daily limit reached" : `${remaining}/${DAILY_LIMITS.analyze} free today`}
          </Text>
        </View>

        <Pressable
          onPress={isLimited ? openPaywall : handleAnalyze}
          disabled={isAnalyzing || !text.trim()}
          style={({ pressed }) => [
            styles.analyzeBtn,
            {
              opacity: isLimited
                ? 1
                : isAnalyzing || !text.trim()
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
                : ["rgba(14,165,233,0.7)", "rgba(6,182,212,0.7)"]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : isLimited ? (
            <>
              <Feather name="shield" size={16} color="#fff" />
              <Text style={styles.analyzeBtnText}>Upgrade to Unlock</Text>
            </>
          ) : (
            <>
              <Feather name="clipboard" size={16} color="#fff" />
              <Text style={styles.analyzeBtnText}>Analyze</Text>
            </>
          )}
        </Pressable>

        {isAnalyzing && (
          <View style={styles.loadingCard}>
            <ActivityIndicator color="#0EA5E9" size="large" />
            <Text style={styles.loadingText}>Reading between the lines...</Text>
          </View>
        )}

        {analysis && (
          <View style={styles.results}>
            <View style={styles.scoreRow}>
              <ScoreRing score={analysis.score} />
              <View style={{ flex: 1 }}>
                <Text style={styles.vibeText}>{analysis.vibe}</Text>
                <Text style={styles.toneText}>{analysis.tone}</Text>
              </View>
            </View>

            {analysis.red_flags.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Feather name="alert-triangle" size={13} color="#F87171" />
                  <Text style={[styles.sectionLabel, { color: "#F87171" }]}>RED FLAGS</Text>
                </View>
                {analysis.red_flags.map((flag, i) => (
                  <View key={i} style={styles.flagRow}>
                    <View style={[styles.flagDot, { backgroundColor: "#F87171" }]} />
                    <Text style={styles.flagText}>{flag}</Text>
                  </View>
                ))}
              </View>
            )}

            {analysis.green_flags.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Feather name="check-circle" size={13} color="#34D399" />
                  <Text style={[styles.sectionLabel, { color: "#34D399" }]}>GREEN FLAGS</Text>
                </View>
                {analysis.green_flags.map((flag, i) => (
                  <View key={i} style={styles.flagRow}>
                    <View style={[styles.flagDot, { backgroundColor: "#34D399" }]} />
                    <Text style={styles.flagText}>{flag}</Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.insightCard}>
              <Text style={styles.insightLabel}>SUBTEXT</Text>
              <Text style={styles.insightText}>{analysis.subtext}</Text>
            </View>

            <View style={styles.insightCard}>
              <Text style={[styles.insightLabel, { color: "#FBBF24" }]}>POWER DYNAMICS</Text>
              <Text style={styles.insightText}>{analysis.power}</Text>
            </View>

            <View style={[styles.nextMoveCard]}>
              <LinearGradient
                colors={["rgba(6,182,212,0.1)", "rgba(14,165,233,0.05)"]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={styles.sectionHeader}>
                <Feather name="arrow-right-circle" size={13} color="#0EA5E9" />
                <Text style={[styles.sectionLabel, { color: "#0EA5E9" }]}>YOUR NEXT MOVE</Text>
              </View>
              <Text style={[styles.insightText, { color: "rgba(255,255,255,0.8)" }]}>
                {analysis.next_move}
              </Text>
            </View>

            <Text style={styles.repliesLabel}>SUGGESTED REPLIES</Text>
            {analysis.replies.map((reply, i) => {
              const isBlue = reply.label === "Safe";
              const color = isBlue ? "#0EA5E9" : "#A78BFA";
              return (
                <View key={i} style={[styles.replyCard, { borderLeftColor: color + "60" }]}>
                  <View style={[styles.replyBadge, { backgroundColor: color + "20", borderColor: color + "30" }]}>
                    <Text style={[styles.replyBadgeText, { color }]}>{reply.label.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.replyText}>{reply.text}</Text>
                  <ShareBar text={reply.text} />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </DarkBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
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
    marginTop: 1,
  },
  textArea: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "#fff",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    minHeight: 140,
    maxHeight: 200,
    marginBottom: 16,
    lineHeight: 20,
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
  analyzeBtn: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
    overflow: "hidden",
  },
  analyzeBtnText: {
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
  results: {
    gap: 10,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: 2,
  },
  vibeText: {
    fontSize: 13.5,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 20,
    marginBottom: 4,
  },
  toneText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.4)",
    lineHeight: 17,
  },
  section: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.8,
  },
  flagRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginBottom: 4,
  },
  flagDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 6,
  },
  flagText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.65)",
    lineHeight: 19,
  },
  insightCard: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  insightLabel: {
    fontSize: 9,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  insightText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.6)",
    lineHeight: 20,
  },
  nextMoveCard: {
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(14,165,233,0.15)",
    overflow: "hidden",
  },
  repliesLabel: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "rgba(255,255,255,0.25)",
    letterSpacing: 0.8,
    marginTop: 4,
    marginBottom: 6,
    paddingLeft: 2,
  },
  replyCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderLeftWidth: 2,
  },
  replyBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 10,
  },
  replyBadgeText: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    letterSpacing: 0.8,
  },
  replyText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 22,
    marginBottom: 2,
  },
});
