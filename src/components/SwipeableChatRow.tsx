import React, { useEffect, useRef } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import ReanimatedSwipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { ChatItem } from "../data/chats";
import { GlassSurface } from "./GlassSurface";
import { AppleEmojiText } from "./AppleEmojiText";

interface SwipeableChatRowProps {
  chat: ChatItem;
  index: number;
  glassEnabled: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onTogglePin: () => void;
  onToggleUnread: () => void;
  onToggleArchive: () => void;
  onToggleMute: () => void;
  onToggleLock: () => void;
}

export function SwipeableChatRow({
  chat,
  index,
  glassEnabled,
  onPress,
  onLongPress,
  onTogglePin,
  onToggleUnread,
  onToggleArchive,
  onToggleMute,
  onToggleLock,
}: SwipeableChatRowProps) {
  const swipeRef = useRef<SwipeableMethods>(null);
  const isUnread = chat.unreadCount > 0;
  const isTyping = chat.presenceText === "typing...";

  const breathOpacity = useSharedValue(1);

  useEffect(() => {
    if (isTyping) {
      breathOpacity.value = withRepeat(
        withSequence(
          withTiming(0.45, { duration: 900 }),
          withTiming(1, { duration: 900 })
        ),
        -1,
        true
      );
    } else {
      breathOpacity.value = withTiming(1, { duration: 200 });
    }
  }, [isTyping, breathOpacity]);

  const breathingStyle = useAnimatedStyle(() => ({
    opacity: breathOpacity.value,
  }));

  const renderLeftActions = () => (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={() => {
          onTogglePin();
          swipeRef.current?.close();
        }}
        style={[styles.swipeBtn, styles.pinBtn]}
      >
        <MaterialIcons name="push-pin" size={18} color="#0A0A0A" />
        <Text style={styles.swipeBtnDarkText}>
          {chat.isPinned ? "Unpin" : "Pin"}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => {
          onToggleUnread();
          swipeRef.current?.close();
        }}
        style={[styles.swipeBtn, styles.unreadBtn]}
      >
        <MaterialIcons name="mark-chat-unread" size={18} color="#FFFFFF" />
        <Text style={styles.swipeBtnText}>
          {isUnread ? "Read" : "Unread"}
        </Text>
      </Pressable>
    </View>
  );

  const renderRightActions = () => (
    <View style={styles.actionsRow}>
      <Pressable
        onPress={() => {
          onToggleMute();
          swipeRef.current?.close();
        }}
        style={[styles.swipeBtn, styles.muteBtn]}
      >
        <MaterialIcons
          name={chat.isMuted ? "volume-up" : "volume-off"}
          size={18}
          color="#FFFFFF"
        />
        <Text style={styles.swipeBtnText}>
          {chat.isMuted ? "Unmute" : "Mute"}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => {
          onToggleLock();
          swipeRef.current?.close();
        }}
        style={[styles.swipeBtn, styles.lockBtn]}
      >
        <MaterialIcons
          name={chat.isLocked ? "lock-open" : "lock"}
          size={18}
          color="#FFFFFF"
        />
        <Text style={styles.swipeBtnText}>
          {chat.isLocked ? "Unlock" : "Lock"}
        </Text>
      </Pressable>
      <Pressable
        onPress={() => {
          onToggleArchive();
          swipeRef.current?.close();
        }}
        style={[styles.swipeBtn, styles.archiveBtn]}
      >
        <MaterialIcons name="archive" size={18} color="#FFFFFF" />
        <Text style={styles.swipeBtnText}>Archive</Text>
      </Pressable>
    </View>
  );

  const rowInner = (
    <View style={styles.chatRowInner}>
      <View style={styles.avatarWrap}>
        <Image source={{ uri: chat.avatar }} style={styles.chatAvatar} />
        {chat.online && <View style={styles.onlineDot} />}
      </View>

      <View style={styles.chatBody}>
        <View style={styles.nameRow}>
          <Text style={styles.chatName} numberOfLines={1}>
            {chat.name}
          </Text>
          {chat.username && (
            <Text style={styles.usernameTag} numberOfLines={1}>
              {chat.username}
            </Text>
          )}
          {chat.isLocked && (
            <MaterialIcons name="lock" size={14} color="#00D68F" />
          )}
          {chat.isMuted && (
            <MaterialIcons name="volume-off" size={14} color="#A3A3A3" />
          )}
        </View>
        <Animated.View style={isTyping ? breathingStyle : undefined}>
          <AppleEmojiText
            text={
              isTyping
                ? "typing..."
                : chat.presenceText === "recording audio..."
                  ? "recording audio..."
                  : chat.preview
            }
            emojiSize={15}
            style={[
              styles.chatPreview,
              isUnread && styles.chatPreviewUnread,
              isTyping && styles.chatPreviewTyping,
            ]}
            numberOfLines={1}
          />
        </Animated.View>
      </View>

      {isUnread ? (
        <View style={styles.chatMetaUnread}>
          <Text style={styles.chatTimeUnread}>{chat.time}</Text>
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadBadgeText}>{chat.unreadCount}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.chatMeta}>
          <Text style={styles.chatTime}>{chat.time}</Text>
          {chat.isPinned && (
            <MaterialIcons
              name="push-pin"
              size={14}
              color="#A3A3A3"
              style={styles.pinIcon}
            />
          )}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.chatRowOuter}>
      <ReanimatedSwipeable
        ref={swipeRef}
        renderLeftActions={renderLeftActions}
        renderRightActions={renderRightActions}
        overshootLeft={false}
        overshootRight={false}
        containerStyle={styles.swipeContainer}
      >
        <Pressable onPress={onPress} onLongPress={onLongPress} delayLongPress={320}>
          {isUnread ? (
            <GlassSurface
              glassEnabled={glassEnabled}
              style={styles.chatRowGlass}
            >
              {rowInner}
            </GlassSurface>
          ) : (
            <View style={styles.chatRowPlain}>{rowInner}</View>
          )}
        </Pressable>
      </ReanimatedSwipeable>
    </View>
  );
}

const styles = StyleSheet.create({
  chatRowOuter: {
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  swipeContainer: {
    backgroundColor: "#121212",
    borderRadius: 20,
    overflow: "hidden",
  },
  chatRowGlass: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    justifyContent: "center",
    backgroundColor: "#1B2026",
  },
  chatRowTypingGlass: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    justifyContent: "center",
    backgroundColor: "rgba(253, 224, 71, 0.16)",
    borderColor: "rgba(253, 224, 71, 0.42)",
    borderWidth: 1,
  },
  chatRowPlain: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    justifyContent: "center",
    backgroundColor: "#121212",
  },
  chatRowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarWrap: {
    position: "relative",
  },
  chatAvatar: {
    width: 52,
    height: 52,
    borderRadius: 9999,
  },
  onlineDot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 12,
    height: 12,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    borderWidth: 2,
    borderColor: "#121212",
  },
  chatBody: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chatName: {
    color: "#F5F5F5",
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "500",
    flexShrink: 1,
  },
  usernameTag: {
    color: "#A3A3A3",
    fontSize: 12,
    flexShrink: 1,
  },
  chatPreview: {
    color: "#D4D4D4",
    fontSize: 14.5,
    lineHeight: 20,
    marginTop: 3,
  },
  chatPreviewUnread: {
    color: "rgba(245, 245, 245, 0.94)",
  },
  chatPreviewTyping: {
    color: "#00D68F",
    fontWeight: "600",
  },
  chatMetaUnread: {
    alignItems: "flex-end",
    gap: 4,
  },
  chatTimeUnread: {
    color: "#00D68F",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadgeText: {
    color: "#0A0A0A",
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  chatMeta: {
    alignItems: "flex-end",
    alignSelf: "flex-start",
    paddingTop: 4,
    gap: 4,
  },
  chatTime: {
    color: "#A3A3A3",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  pinIcon: {
    transform: [{ rotate: "35deg" }],
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 4,
  },
  swipeBtn: {
    width: 64,
    height: 70,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  pinBtn: {
    backgroundColor: "#00D68F",
  },
  unreadBtn: {
    backgroundColor: "#2563EB",
  },
  muteBtn: {
    backgroundColor: "#334155",
  },
  lockBtn: {
    backgroundColor: "#7C3AED",
  },
  archiveBtn: {
    backgroundColor: "#087F5B",
  },
  swipeBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  swipeBtnDarkText: {
    color: "#0A0A0A",
    fontSize: 11,
    fontWeight: "700",
  },
});
