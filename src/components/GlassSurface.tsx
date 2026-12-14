import React from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";

interface GlassSurfaceProps {
  children: React.ReactNode;
  glassEnabled?: boolean;
  intensity?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Frosted glass container using expo-blur with solid #141A20 fallback
 * when glass blur is toggled off.
 */
export function GlassSurface({
  children,
  glassEnabled = true,
  intensity = 48,
  style,
}: GlassSurfaceProps) {
  if (!glassEnabled) {
    return <View style={[styles.solidFallback, style]}>{children}</View>;
  }

  return (
    <BlurView
      intensity={intensity}
      tint="dark"
      experimentalBlurMethod="dimezisBlurView"
      style={[styles.glassContainer, style]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  glassContainer: {
    overflow: "hidden",
    backgroundColor: "rgba(255, 255, 255, 0.055)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.20)",
    borderTopColor: "rgba(255, 255, 255, 0.34)",
  },
  solidFallback: {
    overflow: "hidden",
    backgroundColor: "#141A20",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
});
