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
  missedCallsCount: number;
  glassEnabled: boolean;
}

export function FloatingNav({
  activeTab,
  onSelectTab,
  missedCallsCount,
  glassEnabled,
}: FloatingNavProps) {
  const insets = useSafeAreaInsets();
  const isChatsActive = activeTab === "chats";

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* Soft Dark Gradient Fade Behind Floating Navigation */}
      <LinearGradient
        colors={["transparent", "rgba(18,18,18,0.72)", "rgba(18,18,18,0.96)"]}
        style={styles.bottomGradient}
        pointerEvents="none"
      />

      <Animated.View
        entering={FadeInUp.duration(360).springify()}
        style={[
          styles.navRow,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
        pointerEvents="box-none"
      >
        {/* 1st: Calls */}
        <Pressable
          onPress={() => onSelectTab("calls")}
          accessibilityLabel={`Calls, ${missedCallsCount} missed`}
          style={({ pressed }) => [
            styles.navItemWrap,
            pressed && styles.pressed,
          ]}
        >
          {activeTab === "calls" ? (
            <View style={styles.activePill}>
              <MaterialIcons name="call" size={22} color="#0A0A0A" />
              <Text style={styles.activePillText}>Calls</Text>
            </View>
          ) : (
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="call" size={24} color="#F5F5F5" />
            </GlassSurface>
          )}
          {missedCallsCount > 0 && activeTab !== "calls" && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{missedCallsCount}</Text>
            </View>
          )}
        </Pressable>

        {/* 2nd: Groups / Communities */}
        <Pressable
          onPress={() => onSelectTab("communities")}
          accessibilityLabel="Groups"
          style={({ pressed }) => [
            styles.navItemWrap,
            pressed && styles.pressed,
          ]}
        >
          {activeTab === "communities" ? (
            <View style={styles.activePill}>
              <MaterialIcons name="groups" size={22} color="#0A0A0A" />
              <Text style={styles.activePillText}>Groups</Text>
            </View>
          ) : (
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="groups" size={24} color="#F5F5F5" />
            </GlassSurface>
          )}
        </Pressable>

        {/* 3rd (Center): Wide White Chats Pill */}
        <Pressable
          onPress={() => onSelectTab("chats")}
          accessibilityLabel="Chats"
          style={({ pressed }) => [
            styles.navItemWrap,
            pressed && styles.pressed,
          ]}
        >
          {isChatsActive ? (
            <View style={styles.chatsActivePill}>
              <MaterialIcons name="sms" size={20} color="#0A0A0A" />
              <Text style={styles.chatsActiveText}>Chats</Text>
            </View>
          ) : (
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="sms" size={22} color="#F5F5F5" />
            </GlassSurface>
          )}
        </Pressable>

        {/* 4th: Settings */}
        <Pressable
          onPress={() => onSelectTab("settings")}
          accessibilityLabel="Settings"
          style={({ pressed }) => [
            styles.navItemWrap,
            pressed && styles.pressed,
          ]}
        >
          {activeTab === "settings" ? (
            <View style={styles.activePill}>
              <MaterialIcons name="settings" size={22} color="#0A0A0A" />
              <Text style={styles.activePillText}>Settings</Text>
            </View>
          ) : (
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="settings" size={24} color="#F5F5F5" />
            </GlassSurface>
          )}
        </Pressable>

        {/* 5th: Profile */}
        <Pressable
          onPress={() => onSelectTab("profile")}
          accessibilityLabel="Profile"
          style={({ pressed }) => [
            styles.navItemWrap,
            pressed && styles.pressed,
          ]}
        >
          {activeTab === "profile" ? (
            <View style={styles.activePill}>
              <MaterialIcons name="person" size={22} color="#0A0A0A" />
              <Text style={styles.activePillText}>Profile</Text>
            </View>
          ) : (
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="person" size={24} color="#F5F5F5" />
            </GlassSurface>
          )}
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
    height: 128,
  },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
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
    paddingHorizontal: 16,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  activePillText: {
    color: "#0A0A0A",
    fontSize: 13,
    fontWeight: "700",
  },
  chatsActivePill: {
    height: 52,
    paddingHorizontal: 26,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  chatsActiveText: {
    color: "#0A0A0A",
    fontSize: 14,
    fontWeight: "700",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#0A0A0A",
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
