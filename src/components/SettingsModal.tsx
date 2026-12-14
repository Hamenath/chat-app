import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { SlideInRight, SlideOutRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const insets = useSafeAreaInsets();
  const {
    glassEnabled,
    setGlassEnabled,
    strictSecurityMode,
    setStrictSecurityMode,
    myUsername,
    setMyUsername,
    clearAllChats,
  } = useAppState();

  if (!open) return null;

  return (
    <Animated.View
      entering={SlideInRight.duration(240)}
      exiting={SlideOutRight.duration(200)}
      style={styles.overlay}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 14,
          paddingHorizontal: 16,
          paddingBottom: Math.max(insets.bottom, 24) + 20,
          gap: 14,
        }}
      >
        <View style={styles.topRow}>
          <Pressable onPress={onClose} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color="#F5F5F5" />
          </Pressable>
          <Text style={styles.title}>Settings & Privacy</Text>
          <View style={styles.backBtn} />
        </View>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <Text style={styles.label}>MY @USERNAME</Text>
          <TextInput
            value={myUsername}
            onChangeText={setMyUsername}
            placeholder="@username"
            placeholderTextColor="#A3A3A3"
            style={styles.usernameInput}
          />
        </GlassSurface>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Glass blur effect</Text>
              <Text style={styles.rowSub}>
                Liquid refraction & frosted backdrop
              </Text>
            </View>
            <Switch
              value={glassEnabled}
              onValueChange={setGlassEnabled}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D26A" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Strict Security Mode</Text>
              <Text style={styles.rowSub}>
                Blocks unknown media, mutes unknown callers, hides link previews
              </Text>
            </View>
            <Switch
              value={strictSecurityMode}
              onValueChange={setStrictSecurityMode}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D26A" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassSurface>

        <Pressable
          onPress={() => {
            clearAllChats();
            onClose();
          }}
        >
          <GlassSurface glassEnabled={glassEnabled} style={styles.dangerCard}>
            <Text style={styles.dangerText}>Clear all chats</Text>
          </GlassSurface>
        </Pressable>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
    backgroundColor: "#121212",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { color: "#F5F5F5", fontSize: 18, fontWeight: "600" },
  card: { borderRadius: 22, padding: 16, gap: 12 },
  label: {
    color: "#A3A3A3",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  usernameInput: {
    color: "#00D26A",
    fontSize: 16,
    fontWeight: "500",
    paddingVertical: 4,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  rowBody: { flex: 1 },
  rowTitle: { color: "#F5F5F5", fontSize: 16, fontWeight: "500" },
  rowSub: { color: "#A3A3A3", fontSize: 12.5, marginTop: 2 },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  dangerCard: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14 },
  dangerText: { color: "#FF4D5E", fontSize: 15, fontWeight: "500" },
});
