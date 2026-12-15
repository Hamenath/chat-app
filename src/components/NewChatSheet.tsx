import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatItem, HERO_PORTRAIT_URL } from "../data/chats";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import {
  createGroupConversation,
  getOrCreateDirectConversation,
  ProfileSummary,
  searchProfiles,
} from "../services/chatService";
import { GlassSurface } from "./GlassSurface";

interface NewChatSheetProps {
  open: boolean;
  chats: ChatItem[];
  onClose: () => void;
  onSelectChat: (chatId: string) => void;
  glassEnabled: boolean;
}

export function NewChatSheet({
  open,
  chats,
  onClose,
  onSelectChat,
  glassEnabled,
}: NewChatSheetProps) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [searching, setSearching] = useState(false);
  const [groupMode, setGroupMode] = useState(false);
  const [groupTitle, setGroupTitle] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const [qrScannerOpen, setQrScannerOpen] = useState(false);
  const [cameraPerm, requestCameraPerm] = useCameraPermissions();

  const handleOpenQrScanner = async () => {
    if (!cameraPerm?.granted) {
      const res = await requestCameraPerm();
      if (!res.granted) return;
    }
    setQrScannerOpen(true);
  };

  const handleQrScanned = async (data: string) => {
    const match = /^ping:\/\/user\/([a-z0-9_]+)/i.exec(data.trim());
    if (!match || !user) return;
    setQrScannerOpen(false);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const { data: target } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", match[1].toLowerCase())
      .maybeSingle<{ id: string }>();
    if (target?.id) {
      const convId = await getOrCreateDirectConversation(user.id, target.id);
      if (convId) {
        onSelectChat(convId);
        onClose();
      }
    }
  };

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(() => {
      void searchProfiles(query, user?.id).then((res) => {
        if (!cancelled) {
          setProfiles(res);
          setSearching(false);
        }
      });
    }, 220);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, query, user?.id]);

  const handleSelectProfile = async (target: ProfileSummary) => {
    if (groupMode) {
      setSelectedIds((prev) =>
        prev.includes(target.id)
          ? prev.filter((id) => id !== target.id)
          : [...prev, target.id]
      );
      return;
    }
    if (!user) return;
    setCreating(true);
    try {
      const convId = await getOrCreateDirectConversation(user.id, target.id);
      if (convId) {
        onSelectChat(convId);
        onClose();
      }
    } finally {
      setCreating(false);
    }
  };

  const handleCreateGroup = async () => {
    if (!user || !groupTitle.trim() || selectedIds.length === 0) return;
    setCreating(true);
    try {
      const convId = await createGroupConversation(
        user.id,
        groupTitle.trim(),
        selectedIds
      );
      if (convId) {
        setGroupMode(false);
        setGroupTitle("");
        setSelectedIds([]);
        onSelectChat(convId);
        onClose();
      }
    } finally {
      setCreating(false);
    }
  };

  if (!open) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(160)}
      style={styles.backdrop}
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <Animated.View
        entering={SlideInDown.duration(260)}
        exiting={SlideOutDown.duration(220)}
        style={styles.sheetWrap}
      >
        <GlassSurface
          glassEnabled={glassEnabled}
          intensity={55}
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 20) + 8 },
          ]}
        >
          <View style={styles.grabber} />
          <View style={styles.header}>
            <Text style={styles.title}>New Chat</Text>
            <Pressable
              onPress={onClose}
              accessibilityLabel="Close new chat sheet"
              style={styles.closeBtn}
            >
              <MaterialIcons name="close" size={20} color="#F5F5F5" />
            </Pressable>
          </View>

          <GlassSurface glassEnabled={glassEnabled} style={styles.searchPill}>
            <MaterialIcons name="search" size={18} color="#A3A3A3" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search name or @username..."
              placeholderTextColor="#A3A3A3"
              style={styles.searchInput}
            />
          </GlassSurface>

          <View style={styles.quickRow}>
            {[
              {
                label: groupMode ? "Cancel Group" : "New Group",
                icon: "group-add" as const,
                onPress: () => {
                  setGroupMode((v) => !v);
                  setSelectedIds([]);
                },
              },
              {
                label: "New Contact",
                icon: "person-add" as const,
                onPress: () => {
                  setGroupMode(false);
                  void Share.share({
                    message: "Join me on PING — Emerald Flow 2.0 messaging!",
                  });
                },
              },
              {
                label: "Scan QR",
                icon: "qr-code-scanner" as const,
                onPress: () => void handleOpenQrScanner(),
              },
            ].map((q) => (
              <Pressable
                key={q.label}
                onPress={q.onPress}
                style={{ flex: 1 }}
              >
                <GlassSurface
                  glassEnabled={glassEnabled}
                  style={styles.quickPill}
                >
                  <MaterialIcons name={q.icon} size={16} color="#00D68F" />
                  <Text style={styles.quickLabel}>{q.label}</Text>
                </GlassSurface>
              </Pressable>
            ))}
          </View>

          {groupMode && (
            <View style={{ gap: 8 }}>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.searchPill}
              >
                <MaterialIcons name="groups" size={18} color="#00D68F" />
                <TextInput
                  value={groupTitle}
                  onChangeText={setGroupTitle}
                  placeholder="Group name..."
                  placeholderTextColor="#A3A3A3"
                  style={styles.searchInput}
                />
                {selectedIds.length > 0 && groupTitle.trim().length > 0 && (
                  <Pressable
                    onPress={() => void handleCreateGroup()}
                    style={{
                      backgroundColor: "#00D68F",
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 9999,
                    }}
                  >
                    <Text
                      style={{
                        color: "#080C0A",
                        fontSize: 12,
                        fontWeight: "700",
                      }}
                    >
                      Create ({selectedIds.length})
                    </Text>
                  </Pressable>
                )}
              </GlassSurface>
            </View>
          )}

          <Text style={styles.sectionLabel}>FREQUENTLY CONTACTED</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.freqRail}
          >
            {chats.slice(0, 5).map((c) => (
              <Pressable
                key={`freq-${c.id}`}
                onPress={() => {
                  onSelectChat(c.id);
                  onClose();
                }}
                style={styles.freqItem}
              >
                <Image source={{ uri: c.avatar }} style={styles.freqAvatar} />
                <Text style={styles.freqName} numberOfLines={1}>
                  {c.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Text style={styles.sectionLabel}>
            {searching ? "SEARCHING DIRECTORY..." : "PING DIRECTORY"}
          </Text>
          {(searching || creating) && (
            <ActivityIndicator
              size="small"
              color="#00D68F"
              style={{ marginVertical: 8 }}
            />
          )}
          <FlatList
            data={profiles}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              !searching ? (
                <Text
                  style={{
                    color: "#A3AEA7",
                    textAlign: "center",
                    paddingVertical: 20,
                    fontSize: 13,
                  }}
                >
                  No matching users found
                </Text>
              ) : undefined
            }
            renderItem={({ item }) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <Pressable
                  onPress={() => void handleSelectProfile(item)}
                  style={({ pressed }) => [
                    styles.row,
                    pressed && styles.rowPressed,
                  ]}
                >
                  <Image
                    source={{ uri: item.avatar_url || HERO_PORTRAIT_URL }}
                    style={styles.avatar}
                  />
                  <View style={styles.rowText}>
                    <Text style={styles.name} numberOfLines={1}>
                      {item.full_name}
                    </Text>
                    <Text style={styles.sub} numberOfLines={1}>
                      @{item.username}
                      {item.is_online ? " · Online" : ""}
                    </Text>
                  </View>
                  {groupMode && (
                    <MaterialIcons
                      name={
                        isSelected ? "check-circle" : "radio-button-unchecked"
                      }
                      size={22}
                      color={isSelected ? "#00D68F" : "#747F78"}
                    />
                  )}
                </Pressable>
              );
            }}
          />
        </GlassSurface>
      </Animated.View>

      <Modal
        visible={qrScannerOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setQrScannerOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: "#080C0A" }}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={(res) => void handleQrScanned(res.data)}
          />
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0,0,0,0.4)",
            }}
          >
            <View
              style={{
                width: 240,
                height: 240,
                borderRadius: 28,
                borderWidth: 2,
                borderColor: "#00D68F",
              }}
            />
            <Text
              style={{
                color: "#F5F8F6",
                fontSize: 14,
                fontWeight: "600",
                marginTop: 18,
              }}
            >
              Scan a PING user QR code
            </Text>
            <Pressable
              onPress={() => setQrScannerOpen(false)}
              style={{
                marginTop: 24,
                paddingHorizontal: 22,
                paddingVertical: 10,
                borderRadius: 9999,
                backgroundColor: "rgba(255,255,255,0.14)",
              }}
            >
              <Text style={{ color: "#F5F8F6", fontWeight: "600" }}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 45,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheetWrap: { maxHeight: "82%" },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "rgba(18,18,18,0.95)",
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.28)",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: "#F5F5F5", fontSize: 20, fontWeight: "600" },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  searchPill: {
    height: 42,
    borderRadius: 9999,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, color: "#F5F5F5", fontSize: 14.5 },
  quickRow: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  quickPill: {
    flex: 1,
    height: 36,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  quickLabel: { color: "#F5F5F5", fontSize: 11.5, fontWeight: "600" },
  sectionLabel: {
    color: "#A3A3A3",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    marginTop: 2,
  },
  freqRail: { gap: 14, paddingVertical: 4 },
  freqItem: { alignItems: "center", width: 58, gap: 4 },
  freqAvatar: { width: 48, height: 48, borderRadius: 9999 },
  freqName: { color: "#D4D4D4", fontSize: 11 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 16,
  },
  rowPressed: { backgroundColor: "rgba(255,255,255,0.08)" },
  avatar: { width: 44, height: 44, borderRadius: 9999 },
  rowText: { flex: 1 },
  name: { color: "#F5F5F5", fontSize: 16, fontWeight: "500" },
  sub: { color: "#A3A3A3", fontSize: 13, marginTop: 2 },
});
