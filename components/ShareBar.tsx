import React, { useState } from "react";
import { View, Text, StyleSheet, Pressable, Platform, Linking, Alert } from "react-native";
import { Feather } from "@expo/vector-icons";

interface ShareBarProps {
  text: string;
}

export default function ShareBar({ text }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (Platform.OS === "web") {
        await navigator.clipboard.writeText(text);
      } else {
        const Clipboard = await import("expo-clipboard");
        await Clipboard.setStringAsync(text);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const handleWhatsApp = () => {
    const encoded = encodeURIComponent(text);
    if (Platform.OS === "web") {
      window.open(`https://wa.me/?text=${encoded}`, "_blank");
    } else {
      Linking.openURL(`whatsapp://send?text=${encoded}`).catch(() => {
        Alert.alert("WhatsApp not found", "Please install WhatsApp to use this feature.");
      });
    }
  };

  const handleIMessage = () => {
    const encoded = encodeURIComponent(text);
    if (Platform.OS === "web") {
      window.open(`sms:&body=${encoded}`, "_self");
    } else {
      Linking.openURL(`sms:&body=${encoded}`).catch(() => {});
    }
  };

  return (
    <View style={styles.row}>
      <Pressable
        onPress={handleCopy}
        style={[
          styles.btn,
          copied
            ? { backgroundColor: "rgba(139,92,246,0.15)", borderColor: "rgba(139,92,246,0.3)" }
            : { backgroundColor: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" },
        ]}
      >
        <Feather
          name={copied ? "check" : "copy"}
          size={12}
          color={copied ? "#A78BFA" : "rgba(255,255,255,0.5)"}
        />
        <Text style={[styles.label, { color: copied ? "#A78BFA" : "rgba(255,255,255,0.5)" }]}>
          {copied ? "Copied!" : "Copy"}
        </Text>
      </Pressable>

      <Pressable
        onPress={handleWhatsApp}
        style={[styles.btn, { backgroundColor: "rgba(37,211,102,0.08)", borderColor: "rgba(37,211,102,0.15)" }]}
      >
        <Feather name="message-circle" size={12} color="#25D366" />
        <Text style={[styles.label, { color: "#25D366" }]}>WhatsApp</Text>
      </Pressable>

      <Pressable
        onPress={handleIMessage}
        style={[styles.btn, { backgroundColor: "rgba(52,199,89,0.08)", borderColor: "rgba(52,199,89,0.15)" }]}
      >
        <Feather name="message-square" size={12} color="#34C759" />
        <Text style={[styles.label, { color: "#34C759" }]}>iMessage</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 6,
    marginTop: 12,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  label: {
    fontSize: 11,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
});
