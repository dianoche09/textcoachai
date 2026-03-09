import React from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

const TAB_CONFIG: Record<string, { icon: keyof typeof Feather.glyphMap; label: string }> = {
  index: { icon: "zap", label: "Home" },
  analyze: { icon: "clipboard", label: "Analyze" },
  practice: { icon: "message-circle", label: "Practice" },
  profile: { icon: "user", label: "Profile" },
};

function GlassTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const webBottom = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={[styles.tabBarOuter, { paddingBottom: insets.bottom + webBottom || 16 }]}>
      <LinearGradient
        colors={["transparent", "rgba(15,10,26,0.95)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.4 }}
        style={{ ...StyleSheet.absoluteFillObject, pointerEvents: "none" as const }}
      />
      <View style={styles.tabBarInner}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        {state.routes.map((route: any, index: number) => {
          const config = TAB_CONFIG[route.name];
          if (!config) return null;
          const active = state.index === index;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <Feather
                name={config.icon}
                size={20}
                color={active ? "#A78BFA" : "rgba(255,255,255,0.25)"}
              />
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: active ? "#A78BFA" : "rgba(255,255,255,0.25)",
                    fontFamily: active ? "PlusJakartaSans_700Bold" : "PlusJakartaSans_500Medium",
                  },
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="analyze" options={{ title: "Analyze" }} />
      <Tabs.Screen name="practice" options={{ title: "Practice" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuter: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
  },
  tabBarInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "rgba(20,16,36,0.85)",
    borderRadius: 22,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  tabItem: {
    alignItems: "center",
    gap: 3,
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minWidth: 64,
  },
  tabItemActive: {
    backgroundColor: "rgba(139,92,246,0.15)",
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.2,
  },
});
