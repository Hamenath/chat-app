import React from "react";
import {
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { BlurView } from "expo-blur";
import { EMERALD_FLOW } from "../theme/goldenEclipse";

interface GlassSurfaceProps {
  children: React.ReactNode;
  glassEnabled?: boolean;
  intensity?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * EMERALD FLOW 2.0 frosted glass container.
 * Uses native BlurView on iOS/Web and warning-free translucent frosted styling on Android,
 * falling back to solid #101713 when glass blur is disabled in Settings.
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

  if (Platform.OS === "android") {
    return <View style={[styles.androidGlass, style]}>{children}</View>;
  }

  return (
    <BlurView
      intensity={intensity}
      tint="dark"
      style={[styles.glassContainer, style]}
    >
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  glassContainer: {
    overflow: "hidden",
    backgroundColor: EMERALD_FLOW.glassSurface,
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
    borderTopColor: EMERALD_FLOW.emeraldBorder,
  },
  androidGlass: {
    overflow: "hidden",
    backgroundColor: "rgba(16, 23, 19, 0.86)",
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
    borderTopColor: EMERALD_FLOW.emeraldBorder,
  },
  solidFallback: {
    overflow: "hidden",
    backgroundColor: EMERALD_FLOW.bgSecondary,
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
  },
});
