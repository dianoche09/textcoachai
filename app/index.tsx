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
import { SITUATIONS, type Situation } from "@/constants/data";
import { useUser } from "@/lib/user-context";
import { getXpForLevel } from "@/lib/store";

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
  const { userData } = useUser();
  const xpProgress = userData.xp / getXpForLevel(userData.level);

  const handleSelect = (situation: Situation) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/coach", params: { situationId: situation.id, situationLabel: situation.label.replace("\n", " ") } });
  };

  const handleCustom = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/coach", params: { situationId: "custom", situationLabel: "Custom Situation" } });
  };

  const webTop = Platform.OS === "web" ? 67 : 0;

  return (
    <View style={[styles.container, { paddingTop: insets.top + webTop }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>Lv {userData.level}</Text>
            </View>
            <View style={styles.xpBarOuter}>
              <View style={[styles.xpBarInner, { width: `${Math.min(xpProgress * 100, 100)}%` }]} />
            </View>
          </View>
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/profile");
            }}
            style={styles.profileBtn}
          >
            <Feather name="user" size={20} color={Colors.text2} />
          </Pressable>
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.title}>{"What's the situation?"}</Text>
          <Text style={styles.subtitle}>{"Pick one. I'll coach you through it."}</Text>
        </View>

        <View style={styles.grid}>
          {SITUATIONS.map((sit) => (
            <Pressable
              key={sit.id}
              onPress={() => handleSelect(sit)}
              style={({ pressed }) => [
                styles.sitCard,
                { backgroundColor: sit.bg, borderColor: sit.color + "20", opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <View style={[styles.sitIconWrap, { backgroundColor: sit.color + "15" }]}>
                <Feather name={ICON_MAP[sit.icon] || "shield"} size={22} color={sit.color} />
              </View>
              <Text style={[styles.sitLabel, { color: sit.color }]}>{sit.label}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={handleCustom}
          style={({ pressed }) => [styles.customCard, { opacity: pressed ? 0.9 : 1 }]}
        >
          <View style={styles.customInner}>
            <View style={styles.customIconWrap}>
              <Feather name="edit-3" size={18} color={Colors.indigo} />
            </View>
            <Text style={styles.customText}>Or describe your own situation...</Text>
            <Feather name="arrow-right" size={16} color={Colors.text4} />
          </View>
        </Pressable>

        <View style={styles.bottomRow}>
          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/analyze");
            }}
            style={({ pressed }) => [styles.bottomCard, { opacity: pressed ? 0.9 : 1 }]}
          >
            <Feather name="clipboard" size={16} color={Colors.sky} />
            <Text style={styles.bottomCardText}>Analyze Text</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/practice");
            }}
            style={({ pressed }) => [styles.bottomCard, { opacity: pressed ? 0.9 : 1 }]}
          >
            <Feather name="message-circle" size={16} color={Colors.amber} />
            <Text style={styles.bottomCardText}>Practice</Text>
          </Pressable>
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingTop: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  levelBadge: {
    backgroundColor: Colors.indigo,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  levelText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  xpBarOuter: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    maxWidth: 120,
    overflow: "hidden",
  },
  xpBarInner: {
    height: 6,
    backgroundColor: Colors.indigo,
    borderRadius: 3,
  },
  profileBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  titleBlock: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    color: Colors.text,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.text3,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  sitCard: {
    width: "31%",
    flexGrow: 1,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    gap: 8,
    minHeight: 110,
  },
  sitIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  sitLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 16,
  },
  customCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  customInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  customIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.indigoS,
    alignItems: "center",
    justifyContent: "center",
  },
  customText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.text2,
  },
  bottomRow: {
    flexDirection: "row",
    gap: 10,
  },
  bottomCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bottomCardText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.text2,
  },
});
