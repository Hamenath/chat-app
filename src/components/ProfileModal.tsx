import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Share,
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
  const { chats, glassEnabled, myUsername, coverUri } = useAppState();
  const [qrOpen, setQrOpen] = useState(false);
  const [detailSheet, setDetailSheet] = useState<
    "media" | "starred" | "groups" | "devices" | "help" | null
  >(null);

  const stats = useMemo(() => {
    const allMsgs = chats.flatMap((c) => c.messages);
    const media = allMsgs.filter(
      (m) => m.type === "image" || m.type === "viewOnce"
    );
    const starred = allMsgs.filter((m) => m.starred);
    const groups = chats.filter((c) => c.isGroup);
    return { media, starred, groups };
  }, [chats]);

  if (!open) return null;

  const handleShareProfile = async () => {
    await Share.share({
      message: `Connect with me on GlassChat: Muthu (${myUsername})`,
    });
  };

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
        <View style={styles.coverWrap}>
          <Image
            source={coverUri ? { uri: coverUri } : { uri: HERO_PORTRAIT_URL }}
            style={styles.coverImg}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["rgba(8,12,10,0.28)", "#080C0A"]}
            style={StyleSheet.absoluteFill}
          />
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close profile"
            style={[styles.backBtn, { top: insets.top + 12 }]}
          >
            <MaterialIcons name="arrow-back" size={22} color="#F5F8F6" />
          </Pressable>
        </View>

        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <Image
              source={coverUri ? { uri: coverUri } : { uri: HERO_PORTRAIT_URL }}
              style={styles.avatar}
            />
            <Pressable
              onPress={onPickAvatar}
              accessibilityLabel="Change avatar"
              style={styles.camBadge}
            >
              <MaterialIcons name="photo-camera" size={18} color="#080C0A" />
            </Pressable>
          </View>
          <Text style={styles.name}>Muthu</Text>
          <Text style={styles.username}>{myUsername} · Online</Text>
          <Text style={styles.about}>Hey there! I am using GlassChat</Text>
        </View>

        <View style={styles.statsRow}>
          {[
            { key: "media" as const, label: `Media (${stats.media.length})` },
            {
              key: "starred" as const,
              label: `Starred (${stats.starred.length})`,
            },
            {
              key: "groups" as const,
              label: `Groups (${stats.groups.length})`,
            },
          ].map((st) => (
            <Pressable
              key={st.key}
              onPress={() => setDetailSheet(st.key)}
              style={styles.statFlex}
            >
              <GlassSurface glassEnabled={glassEnabled} style={styles.statPill}>
                <Text style={styles.statText}>{st.label}</Text>
              </GlassSurface>
            </Pressable>
          ))}
        </View>

        <View style={styles.actionsPad}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.actionCard}>
            {[
              {
                label: "Edit Profile",
                icon: "edit" as const,
                onPress: onPickAvatar,
              },
              {
                label: "Share Profile",
                icon: "share" as const,
                onPress: handleShareProfile,
              },
              {
                label: "Linked Devices",
                icon: "devices" as const,
                onPress: () => setDetailSheet("devices"),
              },
              {
                label: "QR Code",
                icon: "qr-code" as const,
                onPress: () => setQrOpen(true),
              },
              {
                label: "Help & Support",
                icon: "help-outline" as const,
                onPress: () => setDetailSheet("help"),
              },
            ].map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <View style={styles.divider} />}
                <Pressable onPress={item.onPress} style={styles.actionRow}>
                  <MaterialIcons name={item.icon} size={20} color="#00D68F" />
                  <Text style={styles.actionText}>{item.label}</Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color="#A3AEA7"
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
            <MaterialIcons name="qr-code-2" size={160} color="#F5F8F6" />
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

      {detailSheet && (
        <View style={styles.qrBackdrop}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.detailCard}>
            <Text style={styles.detailTitle}>
              {detailSheet === "media"
                ? "Shared Media"
                : detailSheet === "starred"
                  ? "Starred Messages"
                  : detailSheet === "groups"
                    ? "Your Groups"
                    : detailSheet === "devices"
                      ? "Linked Devices"
                      : "Help & Support"}
            </Text>
            {detailSheet === "starred" &&
              (stats.starred.length > 0 ? (
                stats.starred.map((m) => (
                  <Text key={m.id} style={styles.detailRow}>
                    ★ {m.text}
                  </Text>
                ))
              ) : (
                <Text style={styles.detailEmpty}>No starred messages yet.</Text>
              ))}
            {detailSheet === "groups" &&
              stats.groups.map((g) => (
                <Text key={g.id} style={styles.detailRow}>
                  • {g.name}
                </Text>
              ))}
            {detailSheet === "media" && (
              <Text style={styles.detailEmpty}>
                {stats.media.length} shared photos and view-once items.
              </Text>
            )}
            {detailSheet === "devices" && (
              <Text style={styles.detailEmpty}>
                1 active session · Android Flagship (This Device)
              </Text>
            )}
            {detailSheet === "help" && (
              <Text style={styles.detailEmpty}>
                GlassChat · Emerald Flow 2.0 (Expo SDK 58)
              </Text>
            )}
            <Pressable
              onPress={() => setDetailSheet(null)}
              style={styles.qrClose}
            >
              <Text style={styles.qrCloseText}>Done</Text>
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
    backgroundColor: "#080C0A",
  },
  coverWrap: { height: 220, position: "relative" },
  coverImg: { width: "100%", height: "100%" },
  backBtn: {
    position: "absolute",
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: "rgba(8, 12, 10, 0.55)",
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
    borderColor: "#080C0A",
  },
  camBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  name: { color: "#F5F8F6", fontSize: 26, fontWeight: "600", marginTop: 6 },
  username: { color: "#00D68F", fontSize: 14 },
  about: { color: "#A3AEA7", fontSize: 13 },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    gap: 8,
  },
  statFlex: { flex: 1 },
  statPill: {
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  statText: { color: "#F5F8F6", fontSize: 12.5, fontWeight: "600" },
  actionsPad: { paddingHorizontal: 16 },
  actionCard: { borderRadius: 24, paddingHorizontal: 16, paddingVertical: 6 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  actionText: { flex: 1, color: "#F5F8F6", fontSize: 15.5, fontWeight: "500" },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  qrBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(8,12,10,0.78)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  qrCard: {
    borderRadius: 28,
    padding: 28,
    backgroundColor: "#101713",
    alignItems: "center",
    gap: 14,
  },
  qrTitle: { color: "#F5F8F6", fontSize: 16, fontWeight: "600" },
  qrClose: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignSelf: "center",
    marginTop: 6,
  },
  qrCloseText: { color: "#080C0A", fontSize: 14, fontWeight: "700" },
  detailCard: {
    width: "100%",
    borderRadius: 24,
    padding: 20,
    backgroundColor: "#101713",
    gap: 10,
  },
  detailTitle: { color: "#F5F8F6", fontSize: 18, fontWeight: "600" },
  detailRow: { color: "#F5F8F6", fontSize: 14 },
  detailEmpty: { color: "#A3AEA7", fontSize: 14 },
});
