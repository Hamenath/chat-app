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

  const mainTabs: {
    key: NavTab;
    label: string;
    icon: keyof typeof MaterialIcons.glyphMap;
    badge?: number;
  }[] = [
    { key: "chats", label: "Chats", icon: "sms", badge: unreadChatsCount },
    {
      key: "updates",
      label: "Updates",
      icon: "donut-large",
      badge: unviewedUpdatesCount,
    },
    { key: "communities", label: "Communities", icon: "groups" },
  ];

  const callsActive = activeTab === "calls";

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <LinearGradient
        colors={["transparent", "rgba(8,8,8,0.78)", "rgba(8,8,8,0.97)"]}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <Animated.View
        entering={FadeInUp.duration(320).springify()}
        style={[
          styles.dockRow,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
        pointerEvents="box-none"
      >
        {/* Left Frosted-Glass Pill Capsule */}
        <GlassSurface
          glassEnabled={glassEnabled}
          intensity={52}
          style={styles.mainPill}
        >
          {mainTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => onSelectTab(tab.key)}
                accessibilityLabel={tab.label}
                style={({ pressed }) => [
                  active ? styles.activeInnerPill : styles.idleSlot,
                  pressed && styles.pressed,
                ]}
              >
                <MaterialIcons
                  name={tab.icon}
                  size={21}
                  color={active ? "#FFFFFF" : "#A6A39A"}
                />
                {active && (
                  <Text style={styles.activeLabel}>{tab.label}</Text>
                )}
                {tab.badge !== undefined && tab.badge > 0 && !active && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{tab.badge}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </GlassSurface>

        {/* Right Separate Circular Glass Button (Calls) */}
        <Pressable
          onPress={() => onSelectTab("calls")}
          accessibilityLabel="Calls"
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <GlassSurface
            glassEnabled={glassEnabled}
            intensity={52}
            style={[styles.callsCircle, callsActive && styles.callsCircleActive]}
          >
            <MaterialIcons
              name="call"
              size={22}
              color={callsActive ? "#00D26A" : "#F8F7F2"}
            />
            {missedCallsCount > 0 && !callsActive && (
              <View style={styles.callsBadge}>
                <Text style={styles.badgeText}>{missedCallsCount}</Text>
              </View>
            )}
          </GlassSurface>
        </Pressable>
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
    height: 118,
  },
  dockRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
  },
  mainPill: {
    flex: 1,
    height: 58,
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.18)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
  },
  activeInnerPill: {
    height: 50,
    paddingHorizontal: 18,
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  activeLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  idleSlot: {
    flex: 1,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  callsCircle: {
    width: 58,
    height: 58,
    borderRadius: 9999,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  callsCircleActive: {
    backgroundColor: "rgba(0, 210, 106, 0.18)",
    borderColor: "#00D26A",
  },
  pressed: {
    transform: [{ scale: 0.95 }],
  },
  badge: {
    position: "absolute",
    top: 8,
    right: 12,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  callsBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#080808",
    fontSize: 10,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
