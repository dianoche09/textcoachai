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
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { DAILY_CHALLENGES, BADGES } from "@/constants/data";
import { useUser } from "@/lib/user-context";
import { getXpForLevel } from "@/lib/store";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { userData, completeChallenge, earnXp } = useUser();
  const xpNeeded = getXpForLevel(userData.level);
  const xpProgress = userData.xp / xpNeeded;

  const handleCompleteChallenge = (challenge: typeof DAILY_CHALLENGES[0]) => {
    if (userData.completedChallenges.includes(challenge.id)) return;
    if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeChallenge(challenge.id);
    earnXp(challenge.xp);
  };

  const webTop = Platform.OS === "web" ? 67 : 0;
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 + webBottom }]}
      >
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View style={styles.levelBadgeLarge}>
              <Feather name="award" size={22} color="#fff" />
              <Text style={styles.levelNumber}>{userData.level}</Text>
            </View>
            <View style={styles.levelInfo}>
              <Text style={styles.levelLabel}>Level {userData.level}</Text>
              <Text style={styles.xpLabel}>{userData.xp} / {xpNeeded} XP</Text>
            </View>
            <View style={styles.streakBadge}>
              <Feather name="trending-up" size={14} color={Colors.amber} />
              <Text style={styles.streakText}>{userData.streak}</Text>
            </View>
          </View>
          <View style={styles.xpBarOuter}>
            <View style={[styles.xpBarInner, { width: `${Math.min(xpProgress * 100, 100)}%` }]} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Feather name="edit-3" size={18} color={Colors.indigo} />
            <Text style={styles.statNumber}>{userData.scriptsGenerated}</Text>
            <Text style={styles.statLabel}>Scripts</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="search" size={18} color={Colors.sky} />
            <Text style={styles.statNumber}>{userData.textsAnalyzed}</Text>
            <Text style={styles.statLabel}>Analyzed</Text>
          </View>
          <View style={styles.statCard}>
            <Feather name="message-circle" size={18} color={Colors.emerald} />
            <Text style={styles.statNumber}>{userData.practicesSessions}</Text>
            <Text style={styles.statLabel}>Practices</Text>
          </View>
        </View>

        <View style={styles.section}>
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
                    { opacity: completed ? 0.6 : pressed ? 0.9 : 1 },
                  ]}
                >
                  <View style={[styles.challengeIcon, { backgroundColor: challenge.bg }]}>
                    <Feather
                      name={challenge.icon as keyof typeof Feather.glyphMap}
                      size={16}
                      color={challenge.color}
                    />
                  </View>
                  <View style={styles.challengeInfo}>
                    <Text style={[styles.challengeTitle, completed && styles.challengeCompleted]}>
                      {challenge.title}
                    </Text>
                    <Text style={styles.challengeXp}>+{challenge.xp} XP</Text>
                  </View>
                  {completed ? (
                    <View style={styles.checkCircle}>
                      <Feather name="check" size={14} color={Colors.emerald} />
                    </View>
                  ) : (
                    <Feather name="circle" size={20} color={Colors.border} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Badges</Text>
          <View style={styles.badgeGrid}>
            {BADGES.map((badge) => {
              const earned = userData.badges.includes(badge.id);
              return (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    { backgroundColor: earned ? badge.bg : Colors.card, borderColor: earned ? badge.color + "30" : Colors.border },
                  ]}
                >
                  <Feather
                    name={badge.icon as keyof typeof Feather.glyphMap}
                    size={22}
                    color={earned ? badge.color : Colors.text4}
                  />
                  <Text style={[styles.badgeName, { color: earned ? badge.color : Colors.text4 }]}>
                    {badge.name}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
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
  levelCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.indigo + "20",
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  levelBadgeLarge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.indigo,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 2,
  },
  levelNumber: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.text,
  },
  xpLabel: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.text3,
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.amberS,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  streakText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.amber,
  },
  xpBarOuter: {
    height: 8,
    backgroundColor: Colors.border,
    borderRadius: 4,
    overflow: "hidden",
  },
  xpBarInner: {
    height: 8,
    backgroundColor: Colors.indigo,
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statNumber: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.text,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    color: Colors.text3,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.text,
    marginBottom: 12,
  },
  challengeList: {
    gap: 8,
  },
  challengeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  challengeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text,
  },
  challengeCompleted: {
    textDecorationLine: "line-through",
    color: Colors.text3,
  },
  challengeXp: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.indigo,
    marginTop: 2,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.emeraldS,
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
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    minHeight: 90,
    justifyContent: "center",
  },
  badgeName: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
});
