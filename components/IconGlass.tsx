import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

interface IconGlassProps {
  name: keyof typeof Feather.glyphMap;
  color: string;
  size?: number;
}

export default function IconGlass({ name, color, size = 42 }: IconGlassProps) {
  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size * 0.32,
          backgroundColor: color + "18",
          borderColor: color + "25",
        },
      ]}
    >
      <Feather name={name} size={size * 0.45} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
