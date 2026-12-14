import React, { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";

const FILTERS = ["None", "Warm Studio", "Noir", "Blur BG", "Neon"];

export function ActiveCallOverlay() {
  const insets = useSafeAreaInsets();
  const { activeCall, toggleCallMinimize, endCall, glassEnabled } =
    useAppState();
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [videoOn, setVideoOn] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [dialed, setDialed] = useState("");
  const [frontCam, setFrontCam] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("None");

  useEffect(() => {
    if (!activeCall) return;
    setSeconds(0);
    setMuted(false);
    setSpeaker(false);
    setVideoOn(activeCall.type === "video");
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [activeCall?.name, activeCall?.type]);

  if (!activeCall) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  const timeText = seconds < 2 ? "Ringing..." : `${mins}:${secs}`;

  if (activeCall.minimized) {
    return (
      <Animated.View
        entering={FadeIn.duration(180)}
        style={[styles.pipWrap, { top: insets.top + 12 }]}
      >
        <Pressable onPress={toggleCallMinimize}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.pipPill}>
            <Image
              source={{ uri: activeCall.avatar }}
              style={styles.pipAvatar}
            />
            <View style={styles.pipBody}>
              <Text style={styles.pipName} numberOfLines={1}>
                {activeCall.name}
              </Text>
              <Text style={styles.pipTimer}>{timeText}</Text>
            </View>
            <Pressable onPress={endCall} style={styles.pipEnd}>
              <MaterialIcons name="call-end" size={16} color="#FFFFFF" />
            </Pressable>
          </GlassSurface>
        </Pressable>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(180)}
      style={StyleSheet.absoluteFill}
    >
      <Image
        source={{ uri: activeCall.avatar }}
        style={StyleSheet.absoluteFill}
        blurRadius={35}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["rgba(18,18,18,0.68)", "rgba(18,18,18,0.88)", "#121212"]}
        style={[
          styles.container,
          {
            paddingTop: insets.top + 16,
            paddingBottom: Math.max(insets.bottom, 24) + 12,
          },
        ]}
      >
        <View style={styles.topActions}>
          <Pressable
            onPress={toggleCallMinimize}
            accessibilityLabel="Minimize call to PiP"
            style={styles.topIconBtn}
          >
            <MaterialIcons name="picture-in-picture-alt" size={22} color="#FFFFFF" />
          </Pressable>
          <Pressable
            onPress={() => setFrontCam((v) => !v)}
            accessibilityLabel="Flip camera"
            style={styles.topIconBtn}
          >
            <MaterialIcons name="flip-camera-ios" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.topInfo}>
          <View style={styles.hdBadge}>
            <Text style={styles.hdBadgeText}>HD Voice</Text>
          </View>
          <Text style={styles.callerName}>{activeCall.name}</Text>
          <Text style={styles.callTimer}>{timeText}</Text>
        </View>

        <View style={styles.avatarWrap}>
          <View style={styles.avatarGlow} />
          <Image source={{ uri: activeCall.avatar }} style={styles.avatar} />
        </View>

        {filtersOpen && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.filterBar}>
            {FILTERS.map((f) => (
              <Pressable
                key={f}
                onPress={() => setSelectedFilter(f)}
                style={[
                  styles.filterChip,
                  selectedFilter === f && styles.filterChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedFilter === f && styles.filterChipTextActive,
                  ]}
                >
                  {f}
                </Text>
              </Pressable>
            ))}
          </GlassSurface>
        )}

        {keypadOpen && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.keypadBox}>
            {dialed.length > 0 && (
              <Text style={styles.dialedText}>{dialed}</Text>
            )}
            <View style={styles.keypadGrid}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map(
                (k) => (
                  <Pressable
                    key={k}
                    onPress={() => setDialed((d) => `${d}${k}`)}
                    style={styles.keyBtn}
                  >
                    <Text style={styles.keyText}>{k}</Text>
                  </Pressable>
                )
              )}
            </View>
          </GlassSurface>
        )}

        <GlassSurface glassEnabled={glassEnabled} style={styles.controlsBar}>
          <Pressable
            onPress={() => setSpeaker((v) => !v)}
            style={[styles.controlBtn, speaker && styles.controlBtnActive]}
          >
            <MaterialIcons
              name="volume-up"
              size={22}
              color={speaker ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setKeypadOpen((v) => !v)}
            style={[styles.controlBtn, keypadOpen && styles.controlBtnActive]}
          >
            <MaterialIcons
              name="dialpad"
              size={22}
              color={keypadOpen ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setVideoOn((v) => !v)}
            style={[styles.controlBtn, videoOn && styles.controlBtnActive]}
          >
            <MaterialIcons
              name={videoOn ? "videocam" : "videocam-off"}
              size={22}
              color={videoOn ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setFiltersOpen((v) => !v)}
            style={[styles.controlBtn, filtersOpen && styles.controlBtnActive]}
          >
            <MaterialIcons
              name="auto-awesome"
              size={22}
              color={filtersOpen ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setMuted((v) => !v)}
            style={[styles.controlBtn, muted && styles.controlBtnActive]}
          >
            <MaterialIcons
              name={muted ? "mic-off" : "mic"}
              size={22}
              color={muted ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable onPress={endCall} style={styles.endBtn}>
            <MaterialIcons name="call-end" size={26} color="#FFFFFF" />
          </Pressable>
        </GlassSurface>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pipWrap: {
    position: "absolute",
    right: 16,
    zIndex: 65,
  },
  pipPill: {
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pipAvatar: { width: 32, height: 32, borderRadius: 9999 },
  pipBody: { maxWidth: 110 },
  pipName: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  pipTimer: { color: "#FDE047", fontSize: 11 },
  pipEnd: {
    width: 28,
    height: 28,
    borderRadius: 9999,
    backgroundColor: "#FF4D5E",
    alignItems: "center",
    justifyContent: "center",
  },
  container: { flex: 1, paddingHorizontal: 20, justifyContent: "space-between" },
  topActions: { flexDirection: "row", justifyContent: "space-between" },
  topIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  topInfo: { alignItems: "center" },
  hdBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 9999,
    backgroundColor: "rgba(253, 224, 71, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(253, 224, 71, 0.45)",
  },
  hdBadgeText: { color: "#FDE047", fontSize: 11, fontWeight: "700" },
  keypadBox: { borderRadius: 24, padding: 14, gap: 10 },
  dialedText: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  keypadGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 8,
  },
  keyBtn: {
    width: "31%",
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: { color: "#FFFFFF", fontSize: 18, fontWeight: "600" },
  callerName: { fontSize: 30, fontWeight: "300", color: "#FFFFFF", marginTop: 8 },
  callTimer: { fontSize: 16, color: "#FDE047", marginTop: 4 },
  avatarWrap: { alignItems: "center", justifyContent: "center" },
  avatarGlow: {
    position: "absolute",
    width: 164,
    height: 164,
    borderRadius: 9999,
    backgroundColor: "rgba(253, 224, 71, 0.18)",
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
  },
  filterBar: {
    borderRadius: 20,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  filterChipActive: { backgroundColor: "#FDE047" },
  filterChipText: { color: "#FFFFFF", fontSize: 11, fontWeight: "600" },
  filterChipTextActive: { color: "#0A0A0A" },
  controlsBar: {
    borderRadius: 32,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlBtnActive: { backgroundColor: "#FFFFFF" },
  endBtn: {
    width: 68,
    height: 68,
    borderRadius: 9999,
    backgroundColor: "#FF4D5E",
    alignItems: "center",
    justifyContent: "center",
  },
});
