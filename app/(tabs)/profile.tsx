import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import * as WebBrowser from "expo-web-browser";
import { LEGAL_LINKS } from "@/constants/Legal";

import { DAILY_CHALLENGES, BADGES } from "@/constants/data";
import { useUser, DAILY_LIMITS } from "@/lib/user-context";
import { getXpForLevel } from "@/lib/store";
import DarkBackground from "@/components/DarkBackground";
import IconGlass from "@/components/IconGlass";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userData, completeChallenge, earnXp, openPaywall, isPro, getRemainingUses } = useUser();
  const xpNeeded = getXpForLevel(userData.level);
  const pct = Math.min((userData.xp / xpNeeded) * 100, 100);
  const coachUsed = isPro ? 0 : Math.max(0, DAILY_LIMITS.coach - getRemainingUses("coach"));
  const analyzeUsed = isPro ? 0 : Math.max(0, DAILY_LIMITS.analyze - getRemainingUses("analyze"));
  const practiceUsed = isPro ? 0 : Math.max(0, DAILY_LIMITS.practice - getRemainingUses("practice"));

  const handleCompleteChallenge = (challenge: typeof DAILY_CHALLENGES[0]) => {
    if (userData.completedChallenges.includes(challenge.id)) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeChallenge(challenge.id);
    earnXp(challenge.xp);
  };

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <DarkBackground>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + webTop + 14, paddingBottom: 100 }]}
      >
        <View style={styles.levelCard}>
          <View style={styles.starBg}>
            <Feather name="star" size={100} color="rgba(255,255,255,0.06)" />
          </View>
          <Text style={styles.levelLabel}>LEVEL</Text>
          <Text style={styles.levelNumber}>{userData.level}</Text>
          <View style={styles.streakPill}>
            <Feather name="trending-up" size={13} color="#F59E0B" />
            <Text style={styles.streakPillText}>{userData.streak} day streak</Text>
          </View>
          <View style={styles.xpSection}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>Progress</Text>
              <Text style={styles.xpValue}>{userData.xp}/{xpNeeded} XP</Text>
            </View>
            <View style={styles.xpBarOuter}>
              <LinearGradient
                colors={["#8B5CF6", "#06B6D4"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.xpBarInner, { width: `${pct}%` }]}
              />
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Feather name="edit-3" size={18} color="#8B5CF6" />
            <Text style={styles.statNumber}>{userData.scriptsGenerated}</Text>
            <Text style={styles.statLabel}>Scripts</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="search" size={18} color="#0EA5E9" />
            <Text style={styles.statNumber}>{userData.textsAnalyzed}</Text>
            <Text style={styles.statLabel}>Analyzed</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="message-circle" size={18} color="#10B981" />
            <Text style={styles.statNumber}>{userData.practicesSessions}</Text>
            <Text style={styles.statLabel}>Practices</Text>
          </View>
        </View>

        <Pressable onPress={isPro ? undefined : openPaywall} style={styles.proBanner}>
          <LinearGradient
            colors={isPro
              ? ["rgba(52,211,153,0.15)", "rgba(16,185,129,0.08)"]
              : ["rgba(139,92,246,0.25)", "rgba(99,102,241,0.15)", "rgba(6,182,212,0.1)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.proIcon, isPro && { borderWidth: 1, borderColor: "rgba(52,211,153,0.3)" }]}>
            <LinearGradient
              colors={isPro ? ["#34D399", "#059669"] : ["#A78BFA", "#6366F1"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Feather name={isPro ? "check" : "star"} size={16} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.proTitle, isPro && { color: "#6EE7B7" }]}>
              {isPro ? "Pro Active" : "Upgrade to Pro"}
            </Text>
            <Text style={styles.proSub}>
              {isPro ? "All features unlocked" : "Unlimited coaching"}
            </Text>
          </View>
          {!isPro && (
            <View style={styles.proPrice}>
              <Text style={styles.proPriceText}>$6.99/wk</Text>
            </View>
          )}
        </Pressable>

        {!isPro && (
          <View style={styles.usageRow}>
            <View style={styles.usageItem}>
              <Text style={styles.usageVal}>{coachUsed}/{DAILY_LIMITS.coach}</Text>
              <Text style={styles.usageLabel}>Scripts</Text>
            </View>
            <View style={styles.usageDivider} />
            <View style={styles.usageItem}>
              <Text style={styles.usageVal}>{analyzeUsed}/{DAILY_LIMITS.analyze}</Text>
              <Text style={styles.usageLabel}>Analyzed</Text>
            </View>
            <View style={styles.usageDivider} />
            <View style={styles.usageItem}>
              <Text style={styles.usageVal}>{practiceUsed}/{DAILY_LIMITS.practice}</Text>
              <Text style={styles.usageLabel}>Practice</Text>
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Daily Challenges</Text>
        <View style={styles.challengeList}>
          {DAILY_CHALLENGES.map((challenge) => {
            const completed = userData.completedChallenges.includes(challenge.id);
            return (
              <Pressable
                key={challenge.id}
                onPress={() => handleCompleteChallenge(challenge)}
                disabled={completed}
                style={({ pressed }) => [
                  styles.challengeCard,
                  { opacity: completed ? 0.35 : pressed ? 0.8 : 1 },
                ]}
              >
                <IconGlass name={challenge.icon as keyof typeof Feather.glyphMap} color={challenge.color} size={38} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.challengeTitle, completed && styles.challengeCompleted]}>
                    {challenge.title}
                  </Text>
                  <Text style={styles.challengeXp}>+{challenge.xp} XP</Text>
                </View>
                {completed ? (
                  <View style={styles.checkCircle}>
                    <Feather name="check" size={14} color="#10B981" />
                  </View>
                ) : (
                  <Feather name="circle" size={20} color="rgba(255,255,255,0.15)" />
                )}
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Badges</Text>
        <View style={styles.badgeGrid}>
          {BADGES.map((badge) => {
            const earned = userData.badges.includes(badge.id);
            return (
              <View
                key={badge.id}
                style={[
                  styles.badgeCard,
                  {
                    backgroundColor: earned ? badge.color + "12" : "rgba(255,255,255,0.04)",
                    borderColor: earned ? badge.color + "30" : "rgba(255,255,255,0.08)",
                  },
                ]}
              >
                <Feather
                  name={badge.icon as keyof typeof Feather.glyphMap}
                  size={22}
                  color={earned ? badge.color : "rgba(255,255,255,0.15)"}
                />
                <Text style={[styles.badgeName, { color: earned ? badge.color : "rgba(255,255,255,0.15)" }]}>
                  {badge.name}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.footer}>
          <Text
            style={styles.footerLink}
            onPress={() => WebBrowser.openBrowserAsync(LEGAL_LINKS.TERMS)}
          >
            Terms of Use
          </Text>
          <View style={styles.footerDivider} />
          <Text
            style={styles.footerLink}
            onPress={() => WebBrowser.openBrowserAsync(LEGAL_LINKS.PRIVACY)}
          >
            Privacy Policy
          </Text>
        </View>
      </ScrollView>
    </DarkBackground>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
  },
  levelCard: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 24,
    padding: 28,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    marginBottom: 14,
    overflow: "hidden",
  },
  starBg: {
    position: "absolute",
    top: -20,
    right: -20,
  },
  levelLabel: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.3)",
    letterSpacing: 2,
    marginBottom: 4,
  },
  levelNumber: {
    fontSize: 48,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    color: "#8B5CF6",
    lineHeight: 56,
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(245,158,11,0.1)",
    borderWidth: 1,
    borderColor: "rgba(245,158,11,0.15)",
  },
  streakPillText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "#F59E0B",
  },
  xpSection: {
    width: "100%",
    marginTop: 16,
  },
  xpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  xpLabel: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.3)",
  },
  xpValue: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "#A78BFA",
  },
  xpBarOuter: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
  },
  xpBarInner: {
    height: 6,
    borderRadius: 3,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  statNumber: {
    fontSize: 22,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.3)",
  },
  proBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 10,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(139,92,246,0.25)",
    overflow: "hidden",
    marginBottom: 20,
  },
  proIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  proTitle: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#E0DDFF",
  },
  proSub: {
    fontSize: 10,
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
  sectionTitle: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
    marginBottom: 10,
  },
  challengeList: {
    gap: 8,
    marginBottom: 20,
  },
  challengeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  challengeTitle: {
    fontSize: 14,
    fontFamily: "PlusJakartaSans_600SemiBold",
    color: "rgba(255,255,255,0.85)",
  },
  challengeCompleted: {
    textDecorationLine: "line-through",
    color: "rgba(255,255,255,0.3)",
  },
  challengeXp: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "#A78BFA",
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(16,185,129,0.15)",
    borderWidth: 1,
    borderColor: "rgba(16,185,129,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  badgeCard: {
    width: "31%",
    flexGrow: 1,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    minHeight: 90,
    justifyContent: "center",
  },
  badgeName: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
    textAlign: "center",
  },
  usageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 14,
    paddingVertical: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  usageItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  usageVal: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "rgba(255,255,255,0.55)",
  },
  usageLabel: {
    fontSize: 10,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "rgba(255,255,255,0.25)",
  },
  usageDivider: {
    width: 1,
    height: 26,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 32,
    marginBottom: 20,
    opacity: 0.6,
  },
  footerLink: {
    fontSize: 12,
    fontFamily: "PlusJakartaSans_500Medium",
    color: "#A78BFA",
    textDecorationLine: "underline",
  },
  footerDivider: {
    width: 1,
    height: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
});
