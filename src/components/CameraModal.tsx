import React, { useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { useAuth } from "../context/AuthContext";
import { uploadMediaToBucket } from "../services/storageService";
import { GlassSurface } from "./GlassSurface";

interface CameraModalProps {
  open: boolean;
  onClose: () => void;
  onPickGallery: () => void;
  onMediaCaptured?: (publicUrl: string) => void;
}

export function CameraModal({
  open,
  onClose,
  onPickGallery,
  onMediaCaptured,
}: CameraModalProps) {
  const insets = useSafeAreaInsets();
  const { glassEnabled, chats } = useAppState();
  const { user } = useAuth();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const [flash, setFlash] = useState<"Off" | "Auto" | "On">("Auto");
  const [zoom, setZoom] = useState<"0.5x" | "1x" | "2x">("1x");
  const [recording, setRecording] = useState(false);

  if (!open) return null;

  const handleCapture = async () => {
    if (!permission?.granted) {
      await requestPermission();
      return;
    }
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.85 });
      if (photo?.uri && user) {
        const publicUrl = await uploadMediaToBucket(
          "chat-media",
          user.id,
          photo.uri,
          "jpg",
          "image/jpeg"
        );
        if (publicUrl && onMediaCaptured) {
          onMediaCaptured(publicUrl);
        }
        onClose();
      }
    } catch {
      // ignore capture error
    }
  };

  const handleGalleryPick = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      onPickGallery();
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      quality: 0.85,
    });
    if (res.canceled || !res.assets[0]) return;
    if (user) {
      const asset = res.assets[0];
      const isVideo = asset.type === "video";
      const publicUrl = await uploadMediaToBucket(
        "chat-media",
        user.id,
        asset.uri,
        isVideo ? "mp4" : "jpg",
        isVideo ? "video/mp4" : "image/jpeg"
      );
      if (publicUrl && onMediaCaptured) {
        onMediaCaptured(publicUrl);
      }
      onClose();
      return;
    }
    onPickGallery();
  };

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(150)}
      style={[
        styles.overlay,
        {
          paddingTop: insets.top + 14,
          paddingBottom: Math.max(insets.bottom, 20) + 12,
        },
      ]}
    >
      {permission?.granted && (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          flash={flash === "Off" ? "off" : flash === "On" ? "on" : "auto"}
        />
      )}
      {/* Top Floating Controls */}
      <View style={styles.topBar}>
        <Pressable onPress={onClose}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
            <MaterialIcons name="close" size={22} color="#FFFFFF" />
          </GlassSurface>
        </Pressable>

        <Pressable
          onPress={() =>
            setFlash((f) => (f === "Off" ? "Auto" : f === "Auto" ? "On" : "Off"))
          }
        >
          <GlassSurface glassEnabled={glassEnabled} style={styles.flashPill}>
            <MaterialIcons
              name={flash === "Off" ? "flash-off" : "flash-on"}
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.flashText}>{flash}</Text>
          </GlassSurface>
        </Pressable>
      </View>

      {/* Zoom Selector */}
      <View style={styles.centerBottom}>
        <GlassSurface glassEnabled={glassEnabled} style={styles.zoomBar}>
          {(["0.5x", "1x", "2x"] as const).map((z) => (
            <Pressable
              key={z}
              onPress={() => setZoom(z)}
              style={[styles.zoomPill, zoom === z && styles.zoomPillActive]}
            >
              <Text
                style={[styles.zoomText, zoom === z && styles.zoomTextActive]}
              >
                {z}
              </Text>
            </Pressable>
          ))}
        </GlassSurface>

        {/* Recent Gallery Strip */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.thumbStrip}
        >
          {chats.map((c) => (
            <Pressable key={c.id} onPress={() => void handleGalleryPick()}>
              <Image source={{ uri: c.avatar }} style={styles.thumbImg} />
            </Pressable>
          ))}
        </ScrollView>

        {/* Shutter Row */}
        <View style={styles.shutterRow}>
          <Pressable onPress={onPickGallery}>
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="photo-library" size={22} color="#FFFFFF" />
            </GlassSurface>
          </Pressable>

          <Pressable
            onPress={onPickGallery}
            onLongPress={() => setRecording(true)}
            onPressOut={() => setRecording(false)}
            style={[styles.shutterOuter, recording && styles.shutterRecording]}
          >
            <View style={styles.shutterInner} />
          </Pressable>

          <Pressable>
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="flip-camera-ios" size={22} color="#FFFFFF" />
            </GlassSurface>
          </Pressable>
        </View>
      </View>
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
    zIndex: 62,
    backgroundColor: "#0A0A0A",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  flashPill: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  flashText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  centerBottom: { gap: 14 },
  zoomBar: {
    alignSelf: "center",
    borderRadius: 9999,
    padding: 4,
    flexDirection: "row",
    gap: 4,
  },
  zoomPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 9999 },
  zoomPillActive: { backgroundColor: "#00D68F" },
  zoomText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  zoomTextActive: { color: "#0A0A0A" },
  thumbStrip: { gap: 8 },
  thumbImg: { width: 54, height: 54, borderRadius: 12 },
  shutterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 9999,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  shutterRecording: { borderColor: "#FF4D5E" },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
  },
});
