import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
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
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [recording, setRecording] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (previewUri) {
        setPreviewUri(null);
        return true;
      }
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, previewUri, onClose]);

  if (!open) return null;

  const handleCapture = async () => {
    if (!permission?.granted) {
      await requestPermission();
      return;
    }
    try {
      const photo = await cameraRef.current?.takePictureAsync({ quality: 0.85 });
      if (photo?.uri) {
        setPreviewUri(photo.uri);
      }
    } catch {
      // ignore capture error
    }
  };

  const handleSendPreview = async () => {
    if (!previewUri || !user) return;
    setUploading(true);
    try {
      const publicUrl = await uploadMediaToBucket(
        "chat-media",
        user.id,
        previewUri,
        "jpg",
        "image/jpeg"
      );
      if (publicUrl && onMediaCaptured) {
        onMediaCaptured(publicUrl);
      }
      setPreviewUri(null);
      setCaption("");
      onClose();
    } finally {
      setUploading(false);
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
      {permission?.granted ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing={facing}
          zoom={zoom === "0.5x" ? 0 : zoom === "1x" ? 0.1 : 0.45}
          flash={flash === "Off" ? "off" : flash === "On" ? "on" : "auto"}
        />
      ) : (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              justifyContent: "center",
              alignItems: "center",
              paddingHorizontal: 28,
            },
          ]}
        >
          <GlassSurface
            glassEnabled={glassEnabled}
            style={{ padding: 20, borderRadius: 24, gap: 12, alignItems: "center" }}
          >
            <MaterialIcons name="photo-camera" size={34} color="#00D68F" />
            <Text style={{ color: "#F5F8F6", fontSize: 16, fontWeight: "700" }}>
              Camera Permission Needed
            </Text>
            <Pressable
              onPress={() => void requestPermission()}
              style={{
                backgroundColor: "#00D68F",
                paddingHorizontal: 18,
                paddingVertical: 10,
                borderRadius: 9999,
              }}
            >
              <Text style={{ color: "#080C0A", fontWeight: "700" }}>
                Allow Camera
              </Text>
            </Pressable>
            <Pressable onPress={() => void Linking.openSettings()}>
              <Text style={{ color: "#A3AEA7", fontSize: 12 }}>
                Open Settings
              </Text>
            </Pressable>
          </GlassSurface>
        </View>
      )}
      {previewUri && (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: "#080C0A",
              zIndex: 80,
              justifyContent: "space-between",
              paddingTop: insets.top + 14,
              paddingBottom: Math.max(insets.bottom, 20) + 12,
              paddingHorizontal: 16,
            },
          ]}
        >
          <Image
            source={{ uri: previewUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="contain"
          />
          <Pressable
            onPress={() => setPreviewUri(null)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "rgba(0,0,0,0.55)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <MaterialIcons name="close" size={22} color="#FFFFFF" />
          </Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="Add a caption..."
              placeholderTextColor="#A3AEA7"
              style={{
                flex: 1,
                height: 46,
                borderRadius: 23,
                backgroundColor: "rgba(16,23,19,0.88)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.14)",
                paddingHorizontal: 16,
                color: "#F5F8F6",
              }}
            />
            <Pressable
              onPress={() => void handleSendPreview()}
              disabled={uploading}
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: "#00D68F",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {uploading ? (
                <ActivityIndicator size="small" color="#080C0A" />
              ) : (
                <MaterialIcons name="send" size={20} color="#080C0A" />
              )}
            </Pressable>
          </View>
        </View>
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
