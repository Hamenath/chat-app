import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NavTab } from "../data/chats";
import { GlassSurface } from "./GlassSurface";

interface FloatingNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadChatsCount: number;
  missedCallsCount: number;
  unviewedUpdatesCount: number;
  glassEnabled: boolean;
}

export function FloatingNav({
  activeTab,
  onSelectTab,
  unreadChatsCount,
  missedCallsCount,
  unviewedUpdatesCount,
  glassEnabled,
}: FloatingNavProps) {
  const insets = useSafeAreaInsets();

  const tabs: {
    key: NavTab;
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    badge?: number;
  }[] = [
    { key: "calls", label: "Calls", icon: "call", badge: missedCallsCount },
    { key: "communities", label: "Communities", icon: "groups" },
    { key: "chats", label: "Chats", icon: "sms", badge: unreadChatsCount },
    {
      key: "updates",
      label: "Updates",
      icon: "donut-large",
      badge: unviewedUpdatesCount,
    },
  ];

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <LinearGradient
        colors={["transparent", "rgba(9,9,9,0.78)", "rgba(9,9,9,0.97)"]}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <Animated.View
        entering={FadeInUp.duration(340).springify()}
        style={[
          styles.navRow,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
        pointerEvents="box-none"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelectTab(tab.key)}
              accessibilityLabel={tab.label}
              style={({ pressed }) => [
                styles.navItemWrap,
                pressed && styles.pressed,
              ]}
            >
              {active ? (
                <LinearGradient
                  colors={["#FFE066", "#FFC400", "#B8860B"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.activePill}
                >
                  <MaterialIcons name={tab.icon} size={20} color="#090909" />
                  <Text style={styles.activePillText}>{tab.label}</Text>
                </LinearGradient>
              ) : (
                <GlassSurface
                  glassEnabled={glassEnabled}
                  style={styles.circleBtn}
                >
                  <MaterialIcons name={tab.icon} size={23} color="#F5F5F5" />
                </GlassSurface>
              )}

              {tab.badge !== undefined && tab.badge > 0 && !active && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{tab.badge}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
  bottomGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 128,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 8,
  },
  navItemWrap: {
    position: "relative",
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  circleBtn: {
    width: 52,
    height: 52,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  activePill: {
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  activePillText: {
    color: "#0A0A0A",
    fontSize: 13.5,
    fontWeight: "700",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 9999,
    backgroundColor: "#FDE047",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#0A0A0A",
    fontSize: 11,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
