import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { StatusStory } from "../data/updates";
import { GlassSurface } from "./GlassSurface";

const STATUS_COLORS = ["#1B3A5C", "#087F5B", "#7C3AED", "#991B1B"];

export function UpdatesTab() {
  const insets = useSafeAreaInsets();
  const {
    statuses,
    channels,
    glassEnabled,
    markStatusViewed,
    reactToStatus,
    createStatus,
    toggleFollowChannel,
    reactToChannel,
  } = useAppState();

  const [viewingStory, setViewingStory] = useState<StatusStory | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [statusDraft, setStatusDraft] = useState("");
  const [statusBg, setStatusBg] = useState(STATUS_COLORS[0]);
  const [quickReply, setQuickReply] = useState("");

  const handleOpenStory = (story: StatusStory) => {
    markStatusViewed(story.id);
    setViewingStory(story);
  };

  const handlePublishStatus = () => {
    const trimmed = statusDraft.trim();
    if (!trimmed) return;
    createStatus(trimmed, statusBg);
    setStatusDraft("");
    setComposerOpen(false);
  };

  return (
    <View style={styles.flex1}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 18,
          paddingBottom: Math.max(insets.bottom, 16) + 96,
          gap: 16,
        }}
      >
        <View style={styles.headerPad}>
          <Text style={styles.displayTitle}>Updates</Text>
        </View>

        {/* Status Rings */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionLabel}>STATUS</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storiesRow}
        >
          <Pressable
            onPress={() => setComposerOpen(true)}
            style={styles.storyItem}
          >
            <GlassSurface glassEnabled={glassEnabled} style={styles.addRing}>
              <MaterialIcons name="add" size={26} color="#00D68F" />
            </GlassSurface>
            <Text style={styles.storyName} numberOfLines={1}>
              Add Status
            </Text>
          </Pressable>

          {statuses.map((st) => (
            <Pressable
              key={st.id}
              onPress={() => handleOpenStory(st)}
              style={styles.storyItem}
            >
              <View
                style={[
                  styles.storyRing,
                  st.viewed ? styles.storyRingViewed : styles.storyRingUnread,
                ]}
              >
                <Image source={{ uri: st.avatar }} style={styles.storyAvatar} />
              </View>
              <Text style={styles.storyName} numberOfLines={1}>
                {st.userName}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Channels */}
        <View style={styles.sectionPad}>
          <Text style={styles.sectionLabel}>CHANNELS</Text>
        </View>

        <View style={styles.channelsList}>
          {channels.map((ch) => (
            <GlassSurface
              key={ch.id}
              glassEnabled={glassEnabled}
              style={styles.channelCard}
            >
              <View style={styles.channelHeader}>
                <Image
                  source={{ uri: ch.avatar }}
                  style={styles.channelAvatar}
                />
                <View style={styles.channelMeta}>
                  <Text style={styles.channelName} numberOfLines={1}>
                    {ch.name}
                  </Text>
                  <Text style={styles.channelFollowers}>
                    {ch.followers} followers · {ch.time}
                  </Text>
                </View>
                <Pressable
                  onPress={() => toggleFollowChannel(ch.id)}
                  style={[
                    styles.followBtn,
                    ch.following && styles.followingBtn,
                  ]}
                >
                  <Text
                    style={[
                      styles.followText,
                      ch.following && styles.followingText,
                    ]}
                  >
                    {ch.following ? "Following" : "Follow"}
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.channelPost}>{ch.latestPost}</Text>

              <View style={styles.channelReactions}>
                {ch.reactions.map((r) => (
                  <Pressable
                    key={r.emoji}
                    onPress={() => reactToChannel(ch.id, r.emoji)}
                    style={[
                      styles.reactionChip,
                      r.reacted && styles.reactionChipActive,
                    ]}
                  >
                    <Text style={styles.reactionChipText}>
                      {r.emoji} {r.count}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </GlassSurface>
          ))}
        </View>
      </ScrollView>

      {/* Fullscreen Story Viewer */}
      {viewingStory && (
        <Animated.View
          entering={FadeIn.duration(180)}
          exiting={FadeOut.duration(150)}
          style={[
            styles.storyModal,
            {
              backgroundColor: viewingStory.bgColor ?? "#121212",
              paddingTop: insets.top + 16,
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
        >
          {viewingStory.imageUri && (
            <Image
              source={{ uri: viewingStory.imageUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          )}
          <View style={styles.storyProgressTrack}>
            <View style={styles.storyProgressFill} />
          </View>
          <View style={styles.storyTopBar}>
            <View style={styles.storyUserRow}>
              <Image
                source={{ uri: viewingStory.avatar }}
                style={styles.storyMiniAvatar}
              />
              <View>
                <Text style={styles.storyUserName}>
                  {viewingStory.userName}
                </Text>
                <Text style={styles.storyTime}>{viewingStory.time}</Text>
              </View>
            </View>
            <Pressable onPress={() => setViewingStory(null)}>
              <MaterialIcons name="close" size={26} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.storyCenter}>
            {viewingStory.text && (
              <Text style={styles.storyBodyText}>{viewingStory.text}</Text>
            )}
          </View>

          <View style={styles.storyBottom}>
            <View style={styles.storyEmojis}>
              {["❤️", "🔥", "😂", "👏"].map((e) => (
                <Pressable
                  key={e}
                  onPress={() => reactToStatus(viewingStory.id, e)}
                  style={styles.storyEmojiBtn}
                >
                  <Text style={styles.storyEmojiText}>{e}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.storyReplyRow}>
              <TextInput
                value={quickReply}
                onChangeText={setQuickReply}
                placeholder="Reply to status..."
                placeholderTextColor="rgba(255,255,255,0.7)"
                style={styles.storyReplyInput}
              />
              <Pressable
                onPress={() => {
                  setQuickReply("");
                  setViewingStory(null);
                }}
                style={styles.storySendBtn}
              >
                <MaterialIcons name="send" size={20} color="#0A0A0A" />
              </Pressable>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Create Status Composer */}
      {composerOpen && (
        <View style={[styles.storyModal, { backgroundColor: statusBg }]}>
          <View style={styles.composerTop}>
            <Pressable onPress={() => setComposerOpen(false)}>
              <MaterialIcons name="close" size={26} color="#FFFFFF" />
            </Pressable>
            <View style={styles.colorDots}>
              {STATUS_COLORS.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setStatusBg(c)}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    statusBg === c && styles.colorDotActive,
                  ]}
                />
              ))}
            </View>
          </View>
          <TextInput
            value={statusDraft}
            onChangeText={setStatusDraft}
            placeholder="Type a status..."
            placeholderTextColor="rgba(255,255,255,0.65)"
            multiline
            style={styles.statusInput}
          />
          <Pressable onPress={handlePublishStatus} style={styles.publishBtn}>
            <MaterialIcons name="send" size={22} color="#0A0A0A" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  headerPad: { paddingHorizontal: 16 },
  sectionPad: { paddingHorizontal: 16 },
  displayTitle: {
    color: "#F5F5F5",
    fontSize: 42,
    lineHeight: 46,
    fontWeight: "200",
  },
  sectionLabel: {
    color: "#A3A3A3",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  storiesRow: { paddingHorizontal: 16, gap: 14 },
  storyItem: { alignItems: "center", width: 68, gap: 6 },
  addRing: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  storyRing: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    padding: 2.5,
    borderWidth: 2,
  },
  storyRingUnread: { borderColor: "#00D68F" },
  storyRingViewed: { borderColor: "rgba(255,255,255,0.25)" },
  storyAvatar: { width: "100%", height: "100%", borderRadius: 9999 },
  storyName: { color: "#F5F5F5", fontSize: 12 },
  channelsList: { paddingHorizontal: 16, gap: 12 },
  channelCard: { borderRadius: 22, padding: 14, gap: 10 },
  channelHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  channelAvatar: { width: 42, height: 42, borderRadius: 9999 },
  channelMeta: { flex: 1 },
  channelName: { color: "#F5F5F5", fontSize: 16, fontWeight: "600" },
  channelFollowers: { color: "#A3A3A3", fontSize: 12, marginTop: 1 },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
  },
  followingBtn: { backgroundColor: "rgba(255,255,255,0.14)" },
  followText: { color: "#0A0A0A", fontSize: 12, fontWeight: "700" },
  followingText: { color: "#F5F5F5" },
  channelPost: { color: "#E5E5E5", fontSize: 14, lineHeight: 20 },
  channelReactions: { flexDirection: "row", gap: 8 },
  reactionChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  reactionChipActive: { backgroundColor: "rgba(253, 224, 71,0.28)" },
  reactionChipText: { color: "#F5F5F5", fontSize: 12 },
  storyModal: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 60,
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  storyProgressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  storyProgressFill: {
    width: "68%",
    height: "100%",
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
  },
  storyTopBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  storyUserRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  storyMiniAvatar: { width: 38, height: 38, borderRadius: 9999 },
  storyUserName: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  storyTime: { color: "rgba(255,255,255,0.75)", fontSize: 12 },
  storyCenter: { flex: 1, justifyContent: "center", alignItems: "center" },
  storyBodyText: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "600",
    textAlign: "center",
  },
  storyBottom: { gap: 10 },
  storyEmojis: { flexDirection: "row", justifyContent: "center", gap: 16 },
  storyEmojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  storyEmojiText: { fontSize: 20 },
  storyReplyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  storyReplyInput: {
    flex: 1,
    height: 46,
    borderRadius: 9999,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 16,
    color: "#FFFFFF",
  },
  storySendBtn: {
    width: 46,
    height: 46,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  composerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 48,
  },
  colorDots: { flexDirection: "row", gap: 8 },
  colorDot: { width: 24, height: 24, borderRadius: 9999 },
  colorDotActive: { borderWidth: 2, borderColor: "#FFFFFF" },
  statusInput: {
    color: "#FFFFFF",
    fontSize: 28,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  publishBtn: {
    alignSelf: "flex-end",
    marginBottom: 32,
    width: 56,
    height: 56,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
});
