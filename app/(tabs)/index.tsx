import { Redirect } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { SITUATIONS, type Situation } from "@/constants/data";
import { useUser } from "@/lib/user-context";
import { getXpForLevel } from "@/lib/store";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";

const ICON_MAP: Record<string, keyof typeof Feather.glyphMap> = {
  heart: "heart",
  "dollar-sign": "dollar-sign",
  shield: "shield",
  coffee: "coffee",
  "alert-triangle": "alert-triangle",
  mail: "mail",
};

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { userData, openPaywall, isPro, getRemainingUses } = useUser();
  const xpNeeded = getXpForLevel(userData.level);
  const pct = Math.min((userData.xp / xpNeeded) * 100, 100);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem("@textcoach_onboarded").then((val) => {
      if (!val) {
        router.replace("/onboarding");
      }
    });
  }, []);

  const handleSelectWithPrefill = (sit: Situation, prefill?: string) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({
      pathname: "/coach",
      params: { situationId: sit.id, situationLabel: sit.label, prefill: prefill || "" },
    });
  };

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <DarkBackground>
      <View style={[styles.headerArea, { paddingTop: insets.top + webTop + 14 }]}>
        <View style={styles.headerLeft}>
          <View style={styles.logoWrap}>
            <LinearGradient
              colors={["#A78BFA", "#7C3AED", "#4F46E5"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Feather name="message-square" size={18} color="#fff" />
          </View>
          <View>
            <Text style={styles.logoText}>TextCoach</Text>
            <Text style={styles.logoSub}>AI TEXTING COACH</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.streakBadge}>
            <Feather name="trending-up" size={13} color="#F59E0B" />
            <Text style={styles.streakText}>{userData.streak}</Text>
          </View>
          <View style={styles.xpBadge}>
            <Feather name="zap" size={13} color="#A78BFA" />
            <Text style={styles.xpText}>{userData.xp}</Text>
          </View>
        </View>
      </View>

      <View style={styles.xpBarOuter}>
        <LinearGradient
          colors={["#8B5CF6", "#06B6D4"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.xpBarInner, { width: `${pct}%` }]}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
      >
        <View style={styles.titleBlock}>
          <Text style={styles.title}>
            {"What's the "}
            <Text style={styles.titleGradient}>situation?</Text>
          </Text>
          <Text style={styles.subtitle}>Pick a scenario or describe your own</Text>
        </View>

        {SITUATIONS.map((sit) => {
          const isOpen = expanded === sit.id;
          return (
            <View key={sit.id} style={[styles.sitCard, { borderBottomColor: sit.color + "25" }]}>
              <Pressable
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setExpanded(isOpen ? null : sit.id);
                }}
                style={styles.sitRow}
              >
                <IconGlass name={ICON_MAP[sit.icon] || "shield"} color={sit.color} size={48} />
                <View style={styles.sitInfo}>
                  <Text style={styles.sitLabel}>{sit.label}</Text>
                  <Text style={[styles.sitSub, { color: sit.color + "80" }]}>{sit.sub}</Text>
                </View>
                <View style={{ transform: [{ rotate: isOpen ? "90deg" : "0deg" }] }}>
                  <Feather name="arrow-right" size={16} color="rgba(255,255,255,0.2)" />
                </View>
              </Pressable>

              {isOpen && (
                <View style={styles.examplesWrap}>
                  <View style={styles.divider} />
                  {sit.examples.map((ex, j) => (
                    <Pressable
                      key={j}
                      onPress={() => handleSelectWithPrefill(sit, ex)}
                      style={({ pressed }) => [styles.exampleBtn, { opacity: pressed ? 0.7 : 1 }]}
                    >
                      <Text style={styles.exampleText}>{`"${ex}"`}</Text>
                    </Pressable>
                  ))}
                  <Pressable
                    onPress={() => handleSelectWithPrefill(sit)}
                    style={[styles.customExBtn, { backgroundColor: sit.color + "10", borderColor: sit.color + "20" }]}
                  >
                    <Feather name="edit-3" size={13} color={sit.color} />
                    <Text style={[styles.customExText, { color: sit.color }]}>Write my own...</Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}

        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push({ pathname: "/coach", params: { situationId: "custom", situationLabel: "Custom Situation" } });
          }}
          style={({ pressed }) => [styles.customCard, { opacity: pressed ? 0.8 : 1 }]}
        >
          <View style={styles.customIconWrap}>
            <Feather name="edit-3" size={18} color="#A78BFA" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.customLabel}>Something else entirely</Text>
            <Text style={styles.customSub}>Describe any situation</Text>
          </View>
          <Feather name="arrow-right" size={16} color="rgba(255,255,255,0.15)" />
        </Pressable>

        <Pressable onPress={openPaywall} style={styles.proBanner}>
          <LinearGradient
            colors={["rgba(139,92,246,0.25)", "rgba(99,102,241,0.15)", "rgba(6,182,212,0.1)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.proIcon}>
            <LinearGradient
              colors={["#A78BFA", "#6366F1"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Feather name="star" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.proTitle}>Upgrade to Pro</Text>
            <Text style={styles.proSub}>Unlimited coaching, analysis & practice</Text>
          </View>
          <View style={styles.proPrice}>
            <Text style={styles.proPriceText}>$6.99/wk</Text>
          </View>
        </Pressable>
      </ScrollView>
    </DarkBackground>
  );
}

const styles = StyleSheet.create({
  headerArea: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
    zIndex: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logoWrap: {
    width: 38,
    height: 38,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 18,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "#C4B5FD",
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 8.5,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.2)",
    letterSpacing: 1,
    marginTop: 1,
  },
  headerRight: {
    flexDirection: "row",
    gap: 8,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "rgba(245,158,11,0.1)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.2)",
  },
  streakText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F59E0B",
  },
  xpBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "rgba(139,92,246,0.1)",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.2)",
  },
  xpText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#A78BFA",
  },
  xpBarOuter: {
    marginHorizontal: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    marginBottom: 4,
  },
  xpBarInner: {
    height: 3,
    borderRadius: 2,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  titleBlock: {
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "#F0EEFF",
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  titleGradient: {
    color: "#A78BFA",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
    marginTop: 3,
  },
  sitCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderBottomWidth: 2,
    marginBottom: 8,
    overflow: "hidden",
  },
  sitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    paddingHorizontal: 16,
  },
  sitInfo: {
    flex: 1,
  },
  sitLabel: {
    fontSize: 15,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "rgba(255,255,255,0.9)",
  },
  sitSub: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    marginTop: 1,
  },
  examplesWrap: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 6,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.05)",
    marginBottom: 4,
  },
  exampleBtn: {
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.03)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  exampleText: {
    fontSize: 12.5,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.6)",
    lineHeight: 18,
  },
  customExBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    padding: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  customExText: {
    fontSize: 12.5,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  customCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderBottomWidth: 2,
    borderBottomColor: "rgba(139,92,246,0.15)",
    marginBottom: 12,
  },
  customIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(139,92,246,0.12)",
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  customLabel: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.5)",
  },
  customSub: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.25)",
    marginTop: 1,
  },
  proBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.25)",
    overflow: "hidden",
    marginBottom: 8,
  },
  proIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  proTitle: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#E0DDFF",
  },
  proSub: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.4)",
    marginTop: 1,
  },
  proPrice: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  proPriceText: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#C4B5FD",
  },
});
