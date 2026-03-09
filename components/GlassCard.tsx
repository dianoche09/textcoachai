import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  borderColor?: string;
}

export default function GlassCard({ children, style, borderColor }: GlassCardProps) {
  return (
    <View style={[styles.card, borderColor ? { borderColor } : undefined, style]}>
      <View style={StyleSheet.absoluteFill}>
        <BlurView intensity={24} tint="dark" style={StyleSheet.absoluteFill} />
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  content: {
    padding: 20,
  },
});
