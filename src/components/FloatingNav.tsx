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
    {
      key: "updates",
      label: "Updates",
      icon: "donut-large",
      badge: unviewedUpdatesCount,
    },
    { key: "communities", label: "Communities", icon: "groups" },
    { key: "calls", label: "Calls", icon: "call", badge: missedCallsCount },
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
          styles.dockOuter,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
        pointerEvents="box-none"
      >
        <GlassSurface
          glassEnabled={glassEnabled}
          intensity={50}
          style={styles.dockCapsule}
        >
          {tabs.map((tab, idx) => {
            const active = activeTab === tab.key;
            const isLast = idx === tabs.length - 1;

            if (isLast) {
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => onSelectTab(tab.key)}
                  accessibilityLabel={tab.label}
                  style={({ pressed }) => [
                    styles.goldBoxBtn,
                    active && styles.goldBoxBtnActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialIcons
                    name={tab.icon}
                    size={22}
                    color={active ? "#00D26A" : "#F5F5F5"}
                  />
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{tab.badge}</Text>
                    </View>
                  )}
                </Pressable>
              );
            }

            return (
              <React.Fragment key={tab.key}>
                <Pressable
                  onPress={() => onSelectTab(tab.key)}
                  accessibilityLabel={tab.label}
                  style={({ pressed }) => [
                    styles.dockSlot,
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialIcons
                    name={tab.icon}
                    size={23}
                    color={active ? "#F5F5F5" : "#A5A5A5"}
                  />
                  <View
                    style={[
                      styles.underline,
                      active ? styles.underlineActive : styles.underlineIdle,
                    ]}
                  />
                  {tab.badge !== undefined && tab.badge > 0 && !active && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{tab.badge}</Text>
                    </View>
                  )}
                </Pressable>
                {idx < tabs.length - 2 && <View style={styles.divider} />}
              </React.Fragment>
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
    height: 120,
  },
  dockOuter: {
    paddingHorizontal: 22,
    paddingTop: 8,
    alignItems: "center",
  },
  dockCapsule: {
    width: "100%",
    height: 64,
    borderRadius: 22,
    backgroundColor: "rgba(18, 18, 18, 0.85)",
    borderColor: "rgba(255, 255, 255, 0.12)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  dockSlot: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    position: "relative",
  },
  divider: {
    width: 1,
    height: 26,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  underline: {
    width: 22,
    height: 2.5,
    borderRadius: 9999,
  },
  underlineActive: {
    backgroundColor: "#00D26A",
  },
  underlineIdle: {
    backgroundColor: "transparent",
  },
  goldBoxBtn: {
    width: 56,
    height: 50,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1.5,
    borderColor: "rgba(0, 210, 106, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  goldBoxBtnActive: {
    backgroundColor: "rgba(0, 210, 106, 0.16)",
    borderColor: "#00D26A",
  },
  pressed: {
    transform: [{ scale: 0.94 }],
  },
  badge: {
    position: "absolute",
    top: 4,
    right: 10,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#090909",
    fontSize: 10,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
