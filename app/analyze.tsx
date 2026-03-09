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
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors from "@/constants/colors";
import { streamResponse } from "@/lib/stream";
import { useUser } from "@/lib/user-context";

export default function AnalyzeScreen() {
  const insets = useSafeAreaInsets();
  const { incrementAnalyzes } = useUser();

  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (isAnalyzing || !text.trim()) return;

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
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Analyze Text</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 + webBottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.promptCard}>
          <Feather name="search" size={20} color={Colors.sky} />
          <Text style={styles.promptText}>{"Paste a text message or conversation to decode what's really going on."}</Text>
        </View>

        <TextInput
          style={styles.textArea}
          placeholder='Paste the text here...\n\ne.g., "Hey, I think we should talk sometime. No rush though."'
          placeholderTextColor={Colors.text4}
          multiline
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
        />

        <Pressable
          onPress={handleAnalyze}
          disabled={isAnalyzing || !text.trim()}
          style={({ pressed }) => [
            styles.analyzeBtn,
            { opacity: (isAnalyzing || !text.trim()) ? 0.6 : pressed ? 0.9 : 1 },
          ]}
        >
          {isAnalyzing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Feather name="zap" size={18} color="#fff" />
              <Text style={styles.analyzeBtnText}>Analyze</Text>
            </>
          )}
        </Pressable>

        {(!!result || isAnalyzing) && (
          <Animated.View entering={Platform.OS !== "web" ? FadeInDown.duration(300) : undefined} style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Feather name="file-text" size={16} color={Colors.sky} />
              <Text style={styles.resultTitle}>Analysis</Text>
            </View>
            <Text style={styles.resultText}>{result || "Analyzing..."}</Text>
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
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  promptCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.skyS,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.sky + "20",
  },
  promptText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.sky,
    lineHeight: 18,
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
    minHeight: 140,
    maxHeight: 200,
    marginBottom: 16,
  },
  analyzeBtn: {
    backgroundColor: Colors.sky,
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  analyzeBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  resultCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.sky + "20",
  },
  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  resultTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.sky,
  },
  resultText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.text,
    lineHeight: 22,
  },
});
