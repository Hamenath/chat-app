import React, { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassSurface } from "./GlassSurface";

export interface ActiveCallTarget {
  name: string;
  avatar: string;
  type: "voice" | "video";
}

interface ActiveCallOverlayProps {
  call: ActiveCallTarget | null;
  onEndCall: () => void;
  glassEnabled: boolean;
}

export function ActiveCallOverlay({
  call,
  onEndCall,
  glassEnabled,
}: ActiveCallOverlayProps) {
  const insets = useSafeAreaInsets();
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [videoOn, setVideoOn] = useState(false);

  useEffect(() => {
    if (!call) return;
    setSeconds(0);
    setMuted(false);
    setSpeaker(false);
    setVideoOn(call.type === "video");

    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [call]);

  if (!call) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(180)}
      style={StyleSheet.absoluteFill}
    >
      <LinearGradient
        colors={["#1B3A5C", "#0C1420"]}
        style={[
          styles.container,
          {
            paddingTop: insets.top + 28,
            paddingBottom: Math.max(insets.bottom, 24) + 12,
          },
        ]}
      >
        <View style={styles.topInfo}>
          <Text style={styles.encryptedLabel}>
            {call.type === "video"
              ? "END-TO-END ENCRYPTED VIDEO"
              : "END-TO-END ENCRYPTED"}
          </Text>
          <Text style={styles.callerName}>{call.name}</Text>
          <Text style={styles.callTimer}>
            {seconds < 2 ? "Ringing..." : `${mins}:${secs}`}
          </Text>
        </View>

        <View style={styles.avatarWrap}>
          <View style={styles.avatarGlow} />
          <Image source={{ uri: call.avatar }} style={styles.avatar} />
        </View>

        <GlassSurface glassEnabled={glassEnabled} style={styles.controlsBar}>
          <Pressable
            onPress={() => setSpeaker((v) => !v)}
            accessibilityLabel="Toggle speaker"
            style={[styles.controlBtn, speaker && styles.controlBtnActive]}
          >
            <MaterialIcons
              name="volume-up"
              size={24}
              color={speaker ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setVideoOn((v) => !v)}
            accessibilityLabel="Toggle video"
            style={[styles.controlBtn, videoOn && styles.controlBtnActive]}
          >
            <MaterialIcons
              name={videoOn ? "videocam" : "videocam-off"}
              size={24}
              color={videoOn ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={() => setMuted((v) => !v)}
            accessibilityLabel="Toggle microphone"
            style={[styles.controlBtn, muted && styles.controlBtnActive]}
          >
            <MaterialIcons
              name={muted ? "mic-off" : "mic"}
              size={24}
              color={muted ? "#0A0A0A" : "#FFFFFF"}
            />
          </Pressable>

          <Pressable
            onPress={onEndCall}
            accessibilityLabel="End call"
            style={styles.endBtn}
          >
            <MaterialIcons name="call-end" size={28} color="#FFFFFF" />
          </Pressable>
        </GlassSurface>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: "space-between",
  },
  topInfo: {
    alignItems: "center",
    marginTop: 16,
  },
  encryptedLabel: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    color: "rgba(255,255,255,0.7)",
  },
  callerName: {
    fontSize: 30,
    fontWeight: "300",
    color: "#FFFFFF",
    marginTop: 8,
  },
  callTimer: {
    fontSize: 16,
    color: "#00D26A",
    marginTop: 4,
    fontVariant: ["tabular-nums"],
  },
  avatarWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarGlow: {
    position: "absolute",
    width: 164,
    height: 164,
    borderRadius: 9999,
    backgroundColor: "rgba(0, 210, 106, 0.18)",
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
  },
  controlsBar: {
    borderRadius: 32,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  controlBtnActive: {
    backgroundColor: "#FFFFFF",
  },
  endBtn: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    backgroundColor: "#FF4D5E",
    alignItems: "center",
    justifyContent: "center",
  },
});
