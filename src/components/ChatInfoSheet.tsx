import React from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { SlideInRight, SlideOutRight } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatItem, DisappearingTimer } from "../data/chats";
import { GlassSurface } from "./GlassSurface";

interface ChatInfoSheetProps {
  chat: ChatItem | null;
  open: boolean;
  onClose: () => void;
  glassEnabled: boolean;
  onToggleLock: (chatId: string) => void;
  onToggleMute: (chatId: string) => void;
  onSetDisappearing: (chatId: string, timer: DisappearingTimer) => void;
}

export function ChatInfoSheet({
  chat,
  open,
  onClose,
  glassEnabled,
  onToggleLock,
  onToggleMute,
  onSetDisappearing,
}: ChatInfoSheetProps) {
  const insets = useSafeAreaInsets();

  if (!open || !chat) return null;

  const starredCount = chat.messages.filter((m) => m.starred).length;
  const mediaCount = chat.messages.filter(
    (m) => m.type === "image" || m.type === "viewOnce"
  ).length;
  const timers: DisappearingTimer[] = ["off", "24h", "7d", "90d"];

  return (
    <Animated.View
      entering={SlideInRight.duration(260)}
      exiting={SlideOutRight.duration(210)}
      style={styles.overlay}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 16,
          paddingBottom: Math.max(insets.bottom, 24) + 20,
          gap: 14,
        }}
      >
        <View style={styles.topRow}>
          <Pressable onPress={onClose} style={styles.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color="#F5F5F5" />
          </Pressable>
          <Text style={styles.topTitle}>
            {chat.isGroup ? "Group Info" : "Contact Info"}
          </Text>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.profileBlock}>
          <Image source={{ uri: chat.avatar }} style={styles.avatar} />
          <Text style={styles.name}>{chat.name}</Text>
          <Text style={styles.sub}>
            {chat.username ?? chat.phone ?? "Encrypted chat"}
          </Text>
          {chat.bio && <Text style={styles.bio}>{chat.bio}</Text>}
        </View>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="photo-library" size={20} color="#00D68F" />
              <Text style={styles.rowLabel}>Media, Links & Docs</Text>
            </View>
            <Text style={styles.rowValue}>{mediaCount} items</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="star" size={20} color="#FACC15" />
              <Text style={styles.rowLabel}>Starred Messages</Text>
            </View>
            <Text style={styles.rowValue}>{starredCount}</Text>
          </View>
        </GlassSurface>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="lock" size={20} color="#7C3AED" />
              <Text style={styles.rowLabel}>Chat Lock (Secret Code)</Text>
            </View>
            <Switch
              value={Boolean(chat.isLocked)}
              onValueChange={() => onToggleLock(chat.id)}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="notifications-off" size={20} color="#A3A3A3" />
              <Text style={styles.rowLabel}>Mute Notifications</Text>
            </View>
            <Switch
              value={Boolean(chat.isMuted)}
              onValueChange={() => onToggleMute(chat.id)}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassSurface>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowLeft}>
            <MaterialIcons name="timer" size={20} color="#00D68F" />
            <Text style={styles.rowLabel}>Disappearing Messages</Text>
          </View>
          <View style={styles.timerRow}>
            {timers.map((t) => {
              const active = (chat.disappearingTimer ?? "off") === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => onSetDisappearing(chat.id, t)}
                  style={[styles.timerPill, active && styles.timerPillActive]}
                >
                  <Text
                    style={[
                      styles.timerText,
                      active && styles.timerTextActive,
                    ]}
                  >
                    {t.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassSurface>

        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="storage" size={20} color="#38BDF8" />
              <Text style={styles.rowLabel}>Storage Usage</Text>
            </View>
            <Text style={styles.rowValue}>
              {(chat.storageMb ?? 12.4).toFixed(1)} MB
            </Text>
          </View>
        </GlassSurface>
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
    zIndex: 48,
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
  topTitle: {
    color: "#F5F5F5",
    fontSize: 17,
    fontWeight: "600",
  },
  profileBlock: {
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.18)",
  },
  name: {
    color: "#F5F5F5",
    fontSize: 24,
    fontWeight: "600",
    marginTop: 4,
  },
  sub: {
    color: "#00D68F",
    fontSize: 14,
  },
  bio: {
    color: "#A3A3A3",
    fontSize: 13.5,
    textAlign: "center",
  },
  card: {
    borderRadius: 20,
    padding: 14,
    gap: 12,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  rowLabel: {
    color: "#F5F5F5",
    fontSize: 15,
    fontWeight: "500",
  },
  rowValue: {
    color: "#A3A3A3",
    fontSize: 13.5,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  timerRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  timerPill: {
    flex: 1,
    height: 34,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  timerPillActive: {
    backgroundColor: "#00D68F",
  },
  timerText: {
    color: "#F5F5F5",
    fontSize: 12,
    fontWeight: "600",
  },
  timerTextActive: {
    color: "#0A0A0A",
  },
});
