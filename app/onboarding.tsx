import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ONBOARDING_SLIDES } from "@/constants/data";

const ICON_MAP: Record<string, keyof typeof Feather.glyphMap> = {
  "message-circle": "message-circle",
  target: "target",
  "book-open": "book-open",
  zap: "zap",
};

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = ONBOARDING_SLIDES[slideIndex];
  const webBottom = Platform.OS === "web" ? 34 : 0;

  const handleNext = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (slideIndex < ONBOARDING_SLIDES.length - 1) {
      setSlideIndex(slideIndex + 1);
    } else {
      await AsyncStorage.setItem("@textcoach_onboarded", "true");
      router.replace("/(tabs)");
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#0F0A1A", "#1A1035", "#0D1B2A"]}
        locations={[0, 0.5, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.glow, { backgroundColor: slide.color + "15" }]} />

      <View style={styles.content}>
        <View style={[styles.iconBox, { shadowColor: slide.color }]}>
          <View style={styles.iconBoxInner}>
            <Feather
              name={ICON_MAP[slide.icon] || "zap"}
              size={44}
              color={slide.color}
            />
          </View>
        </View>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.sub}</Text>
      </View>

      <View style={[styles.bottom, { bottom: (insets.bottom || webBottom) + 20 }]}>
        <View style={styles.dots}>
          {ONBOARDING_SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  width: i === slideIndex ? 28 : 8,
                  backgroundColor: i === slideIndex ? slide.color : "rgba(255,255,255,0.12)",
                },
              ]}
            />
          ))}
        </View>
        <Pressable onPress={handleNext} style={styles.button}>
          <LinearGradient
            colors={["rgba(139,92,246,0.8)", "rgba(99,102,241,0.8)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.buttonText}>
            {slideIndex < ONBOARDING_SLIDES.length - 1 ? "Continue" : "Get Started"}
          </Text>
          <Feather name="arrow-right" size={16} color="#fff" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  glow: {
    position: "absolute",
    top: "20%",
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  content: {
    alignItems: "center",
  },
  iconBox: {
    width: 100,
    height: 100,
    borderRadius: 32,
    marginBottom: 32,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 10,
  },
  iconBoxInner: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 30,
    fontFamily: "PlusJakartaSans_700Bold",
    color: "#F0EEFF",
    letterSpacing: -0.5,
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    fontFamily: "PlusJakartaSans_400Regular",
    color: "rgba(255,255,255,0.5)",
    lineHeight: 26,
    textAlign: "center",
    maxWidth: 280,
  },
  bottom: {
    position: "absolute",
    bottom: 50,
    left: 32,
    right: 32,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  button: {
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    overflow: "hidden",
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "PlusJakartaSans_700Bold",
  },
});
