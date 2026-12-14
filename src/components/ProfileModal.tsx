import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { SlideInRight, SlideOutRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HERO_PORTRAIT_URL } from "../data/chats";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onPickAvatar: () => void;
}

export function ProfileModal({
  open,
  onClose,
  onPickAvatar,
}: ProfileModalProps) {
  const insets = useSafeAreaInsets();
  const { glassEnabled, myUsername, coverUri } = useAppState();
  const [qrOpen, setQrOpen] = useState(false);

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
          paddingBottom: Math.max(insets.bottom, 24) + 20,
          gap: 16,
        }}
      >
        {/* Full-bleed Editorial Cover */}
        <View style={styles.coverWrap}>
          <Image
            source={coverUri ? { uri: coverUri } : { uri: HERO_PORTRAIT_URL }}
            style={styles.coverImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["rgba(18,18,18,0.25)", "#121212"]}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={onClose}
            style={[styles.backBtn, { top: insets.top + 12 }]}
          >
            <MaterialIcons name="arrow-back" size={22} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <Image
              source={coverUri ? { uri: coverUri } : { uri: HERO_PORTRAIT_URL }}
              style={styles.avatar}
            />
            <Pressable onPress={onPickAvatar} style={styles.camBadge}>
              <MaterialIcons name="photo-camera" size={18} color="#0A0A0A" />
            </Pressable>
          </View>
          <Text style={styles.name}>Muthu</Text>
          <Text style={styles.username}>{myUsername}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: "Media (48)" },
            { label: "Starred (12)" },
            { label: "Groups (5)" },
          ].map((st) => (
            <GlassSurface
              key={st.label}
              glassEnabled={glassEnabled}
              style={styles.statPill}
            >
              <Text style={styles.statText}>{st.label}</Text>
            </GlassSurface>
          ))}
        </View>

        <View style={styles.actionsPad}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.actionCard}>
            {[
              { label: "Edit Profile", icon: "edit" as const, onPress: onPickAvatar },
              { label: "Linked Devices", icon: "devices" as const, onPress: () => {} },
              { label: "QR Code", icon: "qr-code" as const, onPress: () => setQrOpen(true) },
              { label: "Help & Support", icon: "help-outline" as const, onPress: () => {} },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <View style={styles.divider} />}
                <Pressable onPress={item.onPress} style={styles.actionRow}>
                  <MaterialIcons name={item.icon} size={20} color="#00D26A" />
                  <Text style={styles.actionText}>{item.label}</Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color="#A3A3A3"
                  />
                </Pressable>
              </React.Fragment>
            ))}
          </GlassSurface>
        </View>
      </ScrollView>

      {qrOpen && (
        <View style={styles.qrBackdrop}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.qrCard}>
            <MaterialIcons name="qr-code-2" size={160} color="#F5F5F5" />
            <Text style={styles.qrTitle}>Muthu · {myUsername}</Text>
            <Pressable
              onPress={() => setQrOpen(false)}
              style={styles.qrClose}
            >
              <Text style={styles.qrCloseText}>Close</Text>
            </Pressable>
          </GlassSurface>
        </View>
      )}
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
    zIndex: 52,
    backgroundColor: "#121212",
  },
  coverWrap: { height: 220, position: "relative" },
  coverImg: { width: "100%", height: "100%" },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarSection: { alignItems: "center", marginTop: -64, gap: 4 },
  avatarRing: { position: "relative" },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 9999,
    borderWidth: 3,
    borderColor: "#121212",
  },
  camBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: "#F5F5F5", fontSize: 26, fontWeight: "600", marginTop: 6 },
  username: { color: "#00D26A", fontSize: 14 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    gap: 8,
  },
  statPill: {
    flex: 1,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  statText: { color: "#F5F5F5", fontSize: 12.5, fontWeight: "600" },
  actionsPad: { paddingHorizontal: 16 },
  actionCard: { borderRadius: 24, paddingHorizontal: 16, paddingVertical: 6 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  actionText: { flex: 1, color: "#F5F5F5", fontSize: 15.5, fontWeight: "500" },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  qrBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  qrCard: {
    borderRadius: 28,
    padding: 28,
    backgroundColor: "rgba(22, 26, 31, 0.95)",
    alignItems: "center",
    gap: 14,
  },
  qrTitle: { color: "#F5F5F5", fontSize: 16, fontWeight: "600" },
  qrClose: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
  },
  qrCloseText: { color: "#0A0A0A", fontSize: 14, fontWeight: "700" },
});
