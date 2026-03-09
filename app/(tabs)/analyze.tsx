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

import { streamResponse } from "@/lib/stream";
import { useUser, DAILY_LIMITS } from "@/lib/user-context";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";
import ShareBar from "@/components/ShareBar";

export default function AnalyzeScreen() {
  const insets = useSafeAreaInsets();
  const { incrementAnalyzes, consumeDailyUse, getRemainingUses } = useUser();
  const remaining = getRemainingUses("analyze");
  const isLimited = remaining === 0;

  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (isAnalyzing || !text.trim()) return;
    if (!consumeDailyUse("analyze")) return;

    setIsAnalyzing(true);
    setResult("");
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await streamResponse("analyze", { text: text.trim() }, (content) => {
        setResult(content);
      });
      incrementAnalyzes();
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setResult("Something went wrong. Please try again.");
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
          <View>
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
          onPress={isLimited ? undefined : handleAnalyze}
          disabled={isAnalyzing || !text.trim() || isLimited}
          style={({ pressed }) => [
            styles.analyzeBtn,
            { opacity: (isAnalyzing || !text.trim() || isLimited) ? (isLimited ? 1 : 0.5) : pressed ? 0.9 : 1 },
          ]}
        >
          <LinearGradient
            colors={isLimited ? ["rgba(244,63,94,0.6)", "rgba(225,29,72,0.6)"] : ["rgba(14,165,233,0.7)", "rgba(6,182,212,0.7)"]}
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

        {(!!result || isAnalyzing) && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Feather name="file-text" size={14} color="#0EA5E9" />
              <Text style={styles.resultTitle}>ANALYSIS</Text>
            </View>
            <Text style={styles.resultText}>{result || "Analyzing..."}</Text>
            {!!result && !isAnalyzing && <ShareBar text={result} />}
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
  resultCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderLeftWidth: 2,
    borderLeftColor: "rgba(14,165,233,0.4)",
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#0EA5E9",
    letterSpacing: 0.8,
  },
  resultText: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.7)",
    lineHeight: 22,
  },
});
