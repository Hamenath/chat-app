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
    { key: "chats", label: "Chats", icon: "sms", badge: unreadChatsCount },
    { key: "communities", label: "Groups", icon: "groups" },
    {
      key: "updates",
      label: "Updates",
      icon: "donut-large",
      badge: unviewedUpdatesCount,
    },
    { key: "calls", label: "Calls", icon: "call", badge: missedCallsCount },
  ];

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <LinearGradient
        colors={["transparent", "rgba(8,12,10,0.78)", "rgba(8,12,10,0.97)"]}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <Animated.View
        entering={FadeInUp.duration(300).springify()}
        style={[
          styles.dockOuter,
          { paddingBottom: Math.max(insets.bottom, 14) },
        ]}
        pointerEvents="box-none"
      >
        <GlassSurface
          glassEnabled={glassEnabled}
          intensity={50}
          style={styles.dockCapsule}
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => onSelectTab(tab.key)}
                accessibilityLabel={tab.label}
                style={({ pressed }) => [
                  styles.tabSlot,
                  active && styles.tabSlotActive,
                  pressed && styles.pressed,
                ]}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={20}
                  color={active ? "#080C0A" : "#A3AEA7"}
                />
                {active && <Text style={styles.activeLabel}>{tab.label}</Text>}
                {tab.badge !== undefined && tab.badge > 0 && !active && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{tab.badge}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </GlassSurface>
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
    height: 112,
  },
  dockOuter: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  dockCapsule: {
    width: "100%",
    height: 58,
    borderRadius: 9999,
    backgroundColor: "rgba(16, 23, 19, 0.88)",
    borderColor: "rgba(255, 255, 255, 0.12)",
    flexDirection: "row",
    alignItems: "center",
    padding: 4,
    gap: 4,
  },
  tabSlot: {
    flex: 1,
    height: 50,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    position: "relative",
  },
  tabSlotActive: {
    backgroundColor: "#00D68F",
  },
  activeLabel: {
    color: "#080C0A",
    fontSize: 13,
    fontWeight: "700",
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  badge: {
    position: "absolute",
    top: 7,
    right: 12,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#080C0A",
    fontSize: 10,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
