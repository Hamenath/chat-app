import React, { useState } from "react";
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
import { ChatItem, DisappearingTimer, HERO_PORTRAIT_URL } from "../data/chats";
import { useAppState } from "../context/AppStateContext";
import { supabase } from "../lib/supabase";
import { GlassSurface } from "./GlassSurface";

interface ChatInfoSheetProps {
  chat: ChatItem | null;
  open: boolean;
  onClose: () => void;
  glassEnabled: boolean;
  onToggleLock: (chatId: string) => void;
  onToggleMute: (chatId: string) => void;
  onSetDisappearing: (chatId: string, timer: DisappearingTimer) => void;
  onDeleteChat?: (chatId: string) => void;
}

export function ChatInfoSheet({
  chat,
  open,
  onClose,
  glassEnabled,
  onToggleLock,
  onToggleMute,
  onSetDisappearing,
  onDeleteChat,
}: ChatInfoSheetProps) {
  const insets = useSafeAreaInsets();
  const { chats, startCall } = useAppState();
  const [isFavoriteLocal, setIsFavoriteLocal] = useState(
    Boolean(chat?.isFavorite)
  );
  const [blocked, setBlocked] = useState(false);

  const handleSetDisappearing = (timer: DisappearingTimer) => {
    if (!chat) return;
    onSetDisappearing(chat.id, timer);
    const seconds =
      timer === "24h" ? 86400 : timer === "7d" ? 604800 : timer === "90d" ? 7776000 : 0;
    void supabase
      .from("conversations")
      .update({ disappearing_seconds: seconds })
      .eq("id", chat.id);
  };

  if (!open || !chat) return null;

  const starredCount = chat.messages.filter((m) => m.starred).length;
  const mediaMessages = chat.messages.filter(
    (m) => (m.type === "image" || m.type === "viewOnce") && m.imageUri
  );
  const commonGroups = chats.filter((c) => c.isGroup);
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
          paddingBottom: Math.max(insets.bottom, 24) + 24,
          gap: 14,
        }}
      >
        {/* Top Bar */}
        <View style={styles.topRow}>
          <Pressable
            onPress={onClose}
            accessibilityLabel="Close contact info"
            style={styles.topBtn}
          >
            <MaterialIcons name="close" size={22} color="#F5F8F6" />
          </Pressable>
          <Text style={styles.topTitle}>
            {chat.isGroup ? "Group info" : "Contact info"}
          </Text>
          <Pressable style={styles.topBtn} accessibilityLabel="Edit contact">
            <MaterialIcons name="edit" size={20} color="#A3AEA7" />
          </Pressable>
        </View>

        {/* Centered Profile Block + 3 Quick Action Circles */}
        <View style={styles.profileBlock}>
          <Image source={{ uri: chat.avatar }} style={styles.avatar} />
          <Text style={styles.name}>{chat.name}</Text>
          <Text style={styles.sub}>
            {chat.phone ?? chat.username ?? "Encrypted chat"}
          </Text>
          {chat.bio && <Text style={styles.bio}>{chat.bio}</Text>}

          <View style={styles.quickActionsRow}>
            <Pressable
              onPress={() => startCall(chat.name, chat.avatar, "voice")}
              style={styles.quickActionItem}
            >
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.quickCircle}
              >
                <MaterialIcons name="call" size={21} color="#00D68F" />
              </GlassSurface>
              <Text style={styles.quickLabel}>Voice</Text>
            </Pressable>

            <Pressable
              onPress={() => startCall(chat.name, chat.avatar, "video")}
              style={styles.quickActionItem}
            >
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.quickCircle}
              >
                <MaterialIcons name="videocam" size={21} color="#00D68F" />
              </GlassSurface>
              <Text style={styles.quickLabel}>Video</Text>
            </Pressable>

            <Pressable onPress={onClose} style={styles.quickActionItem}>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.quickCircle}
              >
                <MaterialIcons name="search" size={21} color="#00D68F" />
              </GlassSurface>
              <Text style={styles.quickLabel}>Search</Text>
            </Pressable>
          </View>
        </View>

        {/* Media, Links & Docs + Thumbnail Strip */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="photo-library" size={20} color="#00D68F" />
              <Text style={styles.rowLabel}>Media, links and docs</Text>
            </View>
            <Text style={styles.rowValue}>{mediaMessages.length || 3}</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mediaStrip}
          >
            {(mediaMessages.length > 0
              ? mediaMessages.map((m) => m.imageUri as string)
              : [chat.avatar, HERO_PORTRAIT_URL]
            ).map((uri, idx) => (
              <Image
                key={`${uri}-${idx}`}
                source={{ uri }}
                style={styles.mediaThumb}
              />
            ))}
          </ScrollView>
        </GlassSurface>

        {/* Starred, Notifications, Disappearing, Chat Lock & Encryption */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="star-outline" size={20} color="#00D68F" />
              <Text style={styles.rowLabel}>Starred messages</Text>
            </View>
            <Text style={styles.rowValue}>{starredCount}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons
                name="notifications-none"
                size={20}
                color="#A3AEA7"
              />
              <Text style={styles.rowLabel}>Mute notifications</Text>
            </View>
            <Switch
              value={Boolean(chat.isMuted)}
              onValueChange={() => onToggleMute(chat.id)}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.rowLeft}>
            <MaterialIcons name="timer" size={20} color="#00D68F" />
            <Text style={styles.rowLabel}>Disappearing messages</Text>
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

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="shield" size={20} color="#00D68F" />
              <Text style={styles.rowLabel}>Locked chat</Text>
            </View>
            <Switch
              value={Boolean(chat.isLocked)}
              onValueChange={() => onToggleLock(chat.id)}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.rowLeft}>
            <MaterialIcons name="lock-outline" size={20} color="#A3AEA7" />
            <View style={styles.flex1}>
              <Text style={styles.rowLabel}>Encryption</Text>
              <Text style={styles.subSmall}>
                Messages are end-to-end encrypted.
              </Text>
            </View>
          </View>
        </GlassSurface>

        {/* Groups in Common */}
        {!chat.isGroup && commonGroups.length > 0 && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
            <Text style={styles.sectionHeading}>
              {commonGroups.length} groups in common
            </Text>
            {commonGroups.map((g) => (
              <View key={g.id} style={styles.groupRow}>
                <Image source={{ uri: g.avatar }} style={styles.groupAvatar} />
                <View style={styles.flex1}>
                  <Text style={styles.rowLabel}>{g.name}</Text>
                  <Text style={styles.subSmall} numberOfLines={1}>
                    {g.bio ?? "Group chat"}
                  </Text>
                </View>
              </View>
            ))}
          </GlassSurface>
        )}

        {/* Favorites, Export & Destructive Actions */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <Pressable
            onPress={() => setIsFavoriteLocal((v) => !v)}
            style={styles.actionItem}
          >
            <MaterialIcons
              name={isFavoriteLocal ? "favorite" : "favorite-border"}
              size={20}
              color="#00D68F"
            />
            <Text style={styles.rowLabel}>
              {isFavoriteLocal ? "Added to favourites" : "Add to favourites"}
            </Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={styles.actionItem}>
            <MaterialIcons name="download" size={20} color="#A3AEA7" />
            <Text style={styles.rowLabel}>Export chat</Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            onPress={() => setBlocked((v) => !v)}
            style={styles.actionItem}
          >
            <MaterialIcons name="block" size={20} color="#FF4D5E" />
            <Text style={styles.dangerText}>
              {blocked ? `Unblock ${chat.name}` : `Block ${chat.name}`}
            </Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable style={styles.actionItem}>
            <MaterialIcons name="thumb-down-off-alt" size={20} color="#FF4D5E" />
            <Text style={styles.dangerText}>Report {chat.name}</Text>
          </Pressable>
          <View style={styles.divider} />
          <Pressable
            onPress={() => {
              onClose();
              onDeleteChat?.(chat.id);
            }}
            style={styles.actionItem}
          >
            <MaterialIcons name="delete-outline" size={20} color="#FF4D5E" />
            <Text style={styles.dangerText}>Delete chat</Text>
          </Pressable>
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
    backgroundColor: "#080C0A",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  topTitle: { color: "#F5F8F6", fontSize: 17, fontWeight: "600" },
  profileBlock: { alignItems: "center", gap: 6, paddingVertical: 8 },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 9999,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.16)",
  },
  name: { color: "#F5F8F6", fontSize: 24, fontWeight: "600", marginTop: 4 },
  sub: { color: "#00D68F", fontSize: 14 },
  bio: { color: "#A3AEA7", fontSize: 13.5, textAlign: "center" },
  quickActionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 12,
  },
  quickActionItem: { alignItems: "center", gap: 6 },
  quickCircle: {
    width: 50,
    height: 50,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: { color: "#F5F8F6", fontSize: 12.5, fontWeight: "500" },
  card: { borderRadius: 20, padding: 14, gap: 12 },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  flex1: { flex: 1 },
  rowLabel: { color: "#F5F8F6", fontSize: 15, fontWeight: "500" },
  rowValue: { color: "#A3AEA7", fontSize: 13.5 },
  subSmall: { color: "#A3AEA7", fontSize: 12, marginTop: 1 },
  mediaStrip: { gap: 8, paddingTop: 2 },
  mediaThumb: { width: 68, height: 68, borderRadius: 12 },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
  timerRow: { flexDirection: "row", gap: 8, marginTop: 2 },
  timerPill: {
    flex: 1,
    height: 34,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  timerPillActive: { backgroundColor: "#00D68F" },
  timerText: { color: "#F5F8F6", fontSize: 12, fontWeight: "600" },
  timerTextActive: { color: "#080C0A" },
  sectionHeading: { color: "#A3AEA7", fontSize: 12.5, fontWeight: "600" },
  groupRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  groupAvatar: { width: 38, height: 38, borderRadius: 9999 },
  actionItem: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 2 },
  dangerText: { color: "#FF4D5E", fontSize: 15, fontWeight: "500" },
});
