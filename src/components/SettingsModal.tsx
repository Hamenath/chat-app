import React, { useEffect, useState } from "react";
import {
  Image,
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
import { HERO_PORTRAIT_URL } from "../data/chats";
import { useAppState } from "../context/AppStateContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { GlassSurface } from "./GlassSurface";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onOpenProfile: () => void;
}

export function SettingsModal({
  open,
  onClose,
  onOpenProfile,
}: SettingsModalProps) {
  const insets = useSafeAreaInsets();
  const {
    glassEnabled,
    setGlassEnabled,
    strictSecurityMode,
    setStrictSecurityMode,
    myUsername,
    setMyUsername,
    coverUri,
    clearAllChats,
  } = useAppState();

  const { user, profile, signOut, refreshProfile } = useAuth();

  const [displayName, setDisplayName] = useState(
    profile?.full_name || user?.email?.split("@")[0] || "PING User"
  );
  const [statusText, setStatusText] = useState(
    profile?.bio || profile?.status_text || "Hey there! I am using PING ✨"
  );
  const [editingProfile, setEditingProfile] = useState(false);
  const [readReceipts, setReadReceipts] = useState(
    profile?.privacy_settings?.readReceipts ?? true
  );
  const [enterToSend, setEnterToSend] = useState(false);
  const [haptics, setHaptics] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(
      profile.full_name?.trim() || user?.email?.split("@")[0] || "PING User"
    );
    setStatusText(
      profile.bio?.trim() ||
        profile.status_text?.trim() ||
        "Hey there! I am using PING ✨"
    );
    if (profile.username) {
      setMyUsername(`@${profile.username}`);
    }
    if (profile.privacy_settings) {
      setReadReceipts(profile.privacy_settings.readReceipts ?? true);
    }
  }, [profile, user, setMyUsername]);

  const saveProfileFields = async () => {
    if (!user) return;
    const cleanUsername = myUsername.replace(/^@+/, "").trim().toLowerCase();
    await supabase
      .from("profiles")
      .update({
        full_name: displayName.trim(),
        bio: statusText.trim(),
        status_text: statusText.trim(),
        ...(cleanUsername ? { username: cleanUsername } : {}),
      })
      .eq("id", user.id);
    await refreshProfile();
  };

  const toggleReadReceipts = async (val: boolean) => {
    setReadReceipts(val);
    if (!user) return;
    const nextPrivacy = {
      ...(profile?.privacy_settings ?? {
        readReceipts: true,
        strictSecurityMode: false,
        showLastSeen: true,
      }),
      readReceipts: val,
    };
    await supabase
      .from("profiles")
      .update({ privacy_settings: nextPrivacy })
      .eq("id", user.id);
  };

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
          <Text style={styles.title}>Settings</Text>
          <View style={styles.backBtn} />
        </View>

        {/* Editorial Profile Banner Card */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.profileCard}>
          <Pressable onPress={onOpenProfile}>
            <Image
              source={{
                uri: profile?.avatar_url || coverUri || HERO_PORTRAIT_URL,
              }}
              style={styles.avatar}
            />
          </Pressable>
          <View style={styles.rowBody}>
            {editingProfile ? (
              <View style={styles.editInputs}>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  style={styles.editNameInput}
                />
                <TextInput
                  value={statusText}
                  onChangeText={setStatusText}
                  style={styles.editStatusInput}
                />
              </View>
            ) : (
              <>
                <Text style={styles.profileName}>{displayName}</Text>
                <Text style={styles.profileSub} numberOfLines={1}>
                  {statusText}
                </Text>
              </>
            )}
          </View>
          <Pressable
            onPress={() => {
              if (editingProfile) {
                void saveProfileFields();
              }
              setEditingProfile((v) => !v);
            }}
            style={styles.editBtn}
          >
            <MaterialIcons
              name={editingProfile ? "check" : "edit"}
              size={18}
              color="#00D68F"
            />
          </Pressable>
        </GlassSurface>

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

        {/* Live Functional Toggles */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Glass blur effect</Text>
              <Text style={styles.rowSub}>
                Switch to solid matte #1A1A1A when OFF
              </Text>
            </View>
            <Switch
              value={glassEnabled}
              onValueChange={setGlassEnabled}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Read receipts</Text>
              <Text style={styles.rowSub}>Blue ticks when messages are read</Text>
            </View>
            <Switch
              value={readReceipts}
              onValueChange={(v) => void toggleReadReceipts(v)}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Enter to send</Text>
              <Text style={styles.rowSub}>Send message with Enter key</Text>
            </View>
            <Switch
              value={enterToSend}
              onValueChange={setEnterToSend}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Haptic feedback</Text>
              <Text style={styles.rowSub}>Tactile response on reactions</Text>
            </View>
            <Switch
              value={haptics}
              onValueChange={setHaptics}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
          <View style={styles.divider} />
          <View style={styles.rowBetween}>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Strict Security Mode</Text>
              <Text style={styles.rowSub}>
                Blocks unknown media &amp; mutes unknown callers
              </Text>
            </View>
            <Switch
              value={strictSecurityMode}
              onValueChange={setStrictSecurityMode}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassSurface>

        {/* Storage & Backup */}
        <GlassSurface glassEnabled={glassEnabled} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.rowTitle}>Storage &amp; Backup</Text>
            <Text style={styles.rowSub}>247 MB used</Text>
          </View>
          <View style={styles.storageBar}>
            <View style={[styles.storageSeg, { flex: 4, backgroundColor: "#00D68F" }]} />
            <View style={[styles.storageSeg, { flex: 2.5, backgroundColor: "#38BDF8" }]} />
            <View style={[styles.storageSeg, { flex: 1.5, backgroundColor: "#A855F7" }]} />
          </View>
        </GlassSurface>

        <Pressable onPress={() => setConfirmClear(true)}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.dangerCard}>
            <Text style={styles.dangerText}>Clear all chats</Text>
          </GlassSurface>
        </Pressable>
      </ScrollView>

      {confirmClear && (
        <View style={styles.confirmBackdrop}>
          <GlassSurface glassEnabled={glassEnabled} style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>Clear all chats?</Text>
            <Text style={styles.confirmSub}>
              This will remove all conversations from your list.
            </Text>
            <View style={styles.confirmBtns}>
              <Pressable
                onPress={() => setConfirmClear(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  clearAllChats();
                  setConfirmClear(false);
                  onClose();
                }}
                style={styles.deleteBtn}
              >
                <Text style={styles.deleteText}>Clear</Text>
              </Pressable>
            </View>
          </GlassSurface>
        </View>
      )}

      <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(insets.bottom, 20) }}>
        <Pressable
          onPress={() => {
            onClose();
            void signOut();
          }}
          style={{
            height: 50,
            borderRadius: 16,
            backgroundColor: "rgba(255,77,94,0.16)",
            borderWidth: 1,
            borderColor: "rgba(255,77,94,0.35)",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <MaterialIcons name="logout" size={18} color="#FF4D5E" />
          <Text style={{ color: "#FF4D5E", fontSize: 15, fontWeight: "700" }}>
            Sign Out
          </Text>
        </Pressable>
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
    zIndex: 50,
    backgroundColor: "#080C0A",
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
  profileCard: {
    borderRadius: 24,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: { width: 60, height: 60, borderRadius: 9999 },
  profileName: { color: "#F5F5F5", fontSize: 18, fontWeight: "600" },
  profileSub: { color: "#A3A3A3", fontSize: 13, marginTop: 2 },
  editInputs: { gap: 4 },
  editNameInput: {
    color: "#F5F5F5",
    fontSize: 16,
    fontWeight: "600",
    borderBottomWidth: 1,
    borderBottomColor: "#00D68F",
    paddingVertical: 2,
  },
  editStatusInput: {
    color: "#D4D4D4",
    fontSize: 13,
    paddingVertical: 2,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: { borderRadius: 22, padding: 16, gap: 12 },
  label: {
    color: "#A3A3A3",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  usernameInput: {
    color: "#00D68F",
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
  storageBar: {
    height: 8,
    borderRadius: 9999,
    overflow: "hidden",
    flexDirection: "row",
    gap: 2,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  storageSeg: { height: "100%" },
  dangerCard: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14 },
  dangerText: { color: "#FF4D5E", fontSize: 15, fontWeight: "500" },
  confirmBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  confirmCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: "rgba(22, 26, 31, 0.95)",
    gap: 10,
  },
  confirmTitle: { color: "#F5F5F5", fontSize: 18, fontWeight: "600" },
  confirmSub: { color: "#A3A3A3", fontSize: 14 },
  confirmBtns: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  cancelText: { color: "#F5F5F5", fontSize: 14, fontWeight: "500" },
  deleteBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9999,
    backgroundColor: "#FF4D5E",
  },
  deleteText: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
