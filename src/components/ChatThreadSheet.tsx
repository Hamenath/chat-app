import React, { useEffect, useRef, useState } from "react";
import {
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Animated, {
  FadeIn,
  FadeInUp,
  SlideInRight,
  SlideOutRight,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatItem, MessageItem, ReplyPreview } from "../data/chats";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";
import { ChatInfoSheet } from "./ChatInfoSheet";
import { SwipeableMessageRow } from "./SwipeableMessageRow";
import {
  AppleEmojiIcon,
  AppleEmojiText,
} from "./AppleEmojiText";
import { AppleEmojiPicker } from "./AppleEmojiPicker";

interface ChatThreadSheetProps {
  chat: ChatItem | null;
  onClose: () => void;
}

const QUICK_REACTIONS = ["❤️", "😂", "😮", "😢", "🙏", "👍"];
const APPLE_EMOJI_BASE =
  "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64";
const IOS_EMOJIS: { char: string; code: string }[] = [
  { char: "😀", code: "1f600" },
  { char: "😂", code: "1f602" },
  { char: "🥹", code: "1f979" },
  { char: "😍", code: "1f60d" },
  { char: "🥰", code: "1f970" },
  { char: "😘", code: "1f618" },
  { char: "😎", code: "1f60e" },
  { char: "🤩", code: "1f929" },
  { char: "🥳", code: "1f973" },
  { char: "😭", code: "1f62d" },
  { char: "😮", code: "1f62e" },
  { char: "🤔", code: "1f914" },
  { char: "🤗", code: "1f917" },
  { char: "🙏", code: "1f64f" },
  { char: "👍", code: "1f44d" },
  { char: "👏", code: "1f44f" },
  { char: "🔥", code: "1f525" },
  { char: "✨", code: "2728" },
  { char: "❤️", code: "2764-fe0f" },
  { char: "🩵", code: "1fa75" },
  { char: "💜", code: "1f49c" },
  { char: "💯", code: "1f4af" },
  { char: "🎉", code: "1f389" },
  { char: "🚀", code: "1f680" },
];

export function ChatThreadSheet({ chat, onClose }: ChatThreadSheetProps) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<MessageItem>>(null);
  const {
    chats,
    glassEnabled,
    sendMessage,
    startCall,
    reactToMessage,
    toggleStarMessage,
    togglePinMessage,
    editMessage,
    deleteMessage,
    votePoll,
    markViewOnceOpened,
    rsvpEvent,
    toggleChatLock,
    toggleChatMute,
    setDisappearingTimer,
    groupVoiceChatName,
    setGroupVoiceChatName,
  } = useAppState();

  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<ReplyPreview | null>(null);
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<MessageItem | null>(null);
  const [attachOpen, setAttachOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [reactPickerMsgId, setReactPickerMsgId] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [tappedTimestampId, setTappedTimestampId] = useState<string | null>(null);
  const lastTapRef = useRef<{ id: string; time: number } | null>(null);
  const [viewOnceMode, setViewOnceMode] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceSpeed, setVoiceSpeed] = useState<"1x" | "1.5x" | "2x">("1x");
  const [transcribedIds, setTranscribedIds] = useState<Record<string, boolean>>({});
  const [isRecording, setIsRecording] = useState(false);
  const [viewOnceViewer, setViewOnceViewer] = useState<MessageItem | null>(null);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [wallpaperThemeIdx, setWallpaperThemeIdx] = useState(0);
  const [simTyping, setSimTyping] = useState(false);
  const [lightboxUri, setLightboxUri] = useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [forwardMsg, setForwardMsg] = useState<MessageItem | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);
  const [voiceElapsed, setVoiceElapsed] = useState(0);

  useEffect(() => {
    if (!playingVoiceId) {
      setVoiceElapsed(0);
      return;
    }
    const iv = setInterval(() => {
      setVoiceElapsed((t) => t + 1);
    }, 1000);
    return () => clearInterval(iv);
  }, [playingVoiceId]);

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(null), 1600);
  };

  const WALLPAPER_GLOWS = [
    ["rgba(0, 214, 143, 0.22)", "rgba(56, 189, 248, 0.16)"],
    ["rgba(168, 85, 247, 0.22)", "rgba(236, 72, 153, 0.16)"],
    ["rgba(18, 140, 126, 0.24)", "rgba(0, 214, 143, 0.18)"],
  ];

  const borderProgress = useSharedValue(0);
  const sendScale = useSharedValue(1);

  useEffect(() => {
    if (draft.trim().length === 0) {
      borderProgress.value = withRepeat(
        withTiming(1, { duration: 3600 }),
        -1,
        false
      );
    } else {
      borderProgress.value = withTiming(0, { duration: 250 });
    }
  }, [draft, borderProgress]);

  const sendBtnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const runningBeamStyle = useAnimatedStyle(() => ({
    opacity: draft.trim().length === 0 ? 1 : 0.2,
    transform: [{ rotate: `${borderProgress.value * 360}deg` }],
  }));

  if (!chat) return null;

  const pinnedMessage = chat.messages.find((m) => m.pinned);

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    sendScale.value = withSequence(
      withTiming(0.82, { duration: 80 }),
      withSpring(1.08, { damping: 10, stiffness: 260 }),
      withTiming(1, { duration: 100 })
    );
    if (editingMsgId) {
      editMessage(chat.id, editingMsgId, trimmed);
      setEditingMsgId(null);
    } else {
      sendMessage(chat.id, {
        sender: "me",
        type: "text",
        text: trimmed,
        replyTo: replyTo ?? undefined,
      });
    }
    setDraft("");
    setReplyTo(null);
    setEmojiOpen(false);
    setAttachOpen(false);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);

    if (!editingMsgId) {
      const targetChatId = chat.id;
      const targetName = chat.name;
      setTimeout(() => setSimTyping(true), 600);
      setTimeout(() => {
        setSimTyping(false);
        const replies = [
          "Got it! Looks super clean ✨",
          "Sounds good, see you soon!",
          "Haha love that 😂",
          "Let's do it!",
        ];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        sendMessage(targetChatId, {
          sender: "them",
          senderName: targetName,
          type: "text",
          text: reply,
        });
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
      }, 1500);
    }
  };

  const handlePickPhoto = async () => {
    setAttachOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      if (viewOnceMode) {
        sendMessage(chat.id, {
          sender: "me",
          type: "viewOnce",
          text: "View once photo",
          imageUri: result.assets[0].uri,
          viewOnceKind: "photo",
          viewOnceOpened: false,
        });
        setViewOnceMode(false);
      } else {
        sendMessage(chat.id, {
          sender: "me",
          type: "image",
          text: "Photo",
          imageUri: result.assets[0].uri,
        });
      }
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
    }
  };

  const handleSendPoll = () => {
    setAttachOpen(false);
    sendMessage(chat.id, {
      sender: "me",
      type: "poll",
      text: "Quick Poll: Best time to meet?",
      pollOptions: [
        { id: "po-1", label: "5:00 PM Today", votes: 1, votedByMe: true },
        { id: "po-2", label: "Tomorrow Morning", votes: 0 },
      ],
    });
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
  };

  const handleSendVoiceNote = () => {
    setIsRecording(false);
    if (viewOnceMode) {
      sendMessage(chat.id, {
        sender: "me",
        type: "viewOnce",
        text: "View once voice note",
        durationSec: 6,
        viewOnceKind: "voice",
        viewOnceOpened: false,
      });
      setViewOnceMode(false);
    } else {
      sendMessage(chat.id, {
        sender: "me",
        type: "voice",
        text: "Voice note",
        durationSec: 8,
        transcription: "Sounds good, I'll be there in ten minutes!",
      });
    }
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);
  };

  const canEdit = (msg: MessageItem) =>
    msg.sender === "me" &&
    !msg.deletedForEveryone &&
    Date.now() - msg.createdAt <= 15 * 60 * 1000;

  return (
    <Animated.View
      entering={SlideInRight.duration(260)}
      exiting={SlideOutRight.duration(210)}
      style={styles.overlay}
    >
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Floating Glass Header */}
        <GlassSurface
          glassEnabled={glassEnabled}
          style={[styles.header, { marginTop: insets.top + 10 }]}
        >
          <Pressable
            onPress={() => setInfoOpen(true)}
            style={styles.headerLeft}
          >
            <Pressable
              onPress={onClose}
              accessibilityLabel="Back to chats"
              style={styles.iconBtn}
            >
              <MaterialIcons name="arrow-back" size={22} color="#F5F5F5" />
            </Pressable>

            <View style={styles.avatarWrap}>
              <Image source={{ uri: chat.avatar }} style={styles.avatar} />
              {chat.online && <View style={styles.onlineDot} />}
            </View>

            <View style={styles.titleWrap}>
              <Text style={styles.headerName} numberOfLines={1}>
                {chat.name}
              </Text>
              <Text style={styles.headerSub} numberOfLines={1}>
                {simTyping
                  ? "typing..."
                  : (chat.presenceText ??
                    (chat.isGroup
                      ? "tap for group info"
                      : "last seen recently"))}
              </Text>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            {chat.isGroup && (
              <Pressable
                onPress={() =>
                  setGroupVoiceChatName(
                    groupVoiceChatName === chat.name ? null : chat.name
                  )
                }
                accessibilityLabel="Group voice hangout"
                style={styles.iconBtn}
              >
                <MaterialIcons
                  name="graphic-eq"
                  size={21}
                  color={
                    groupVoiceChatName === chat.name ? "#00D68F" : "#F5F5F5"
                  }
                />
              </Pressable>
            )}
            <Pressable
              onPress={() => startCall(chat.name, chat.avatar, "video")}
              accessibilityLabel="Video call"
              style={styles.iconBtn}
            >
              <MaterialIcons name="videocam" size={22} color="#F5F5F5" />
            </Pressable>
            <Pressable
              onPress={() => startCall(chat.name, chat.avatar, "voice")}
              accessibilityLabel="Voice call"
              style={styles.iconBtn}
            >
              <MaterialIcons name="call" size={20} color="#F5F5F5" />
            </Pressable>
            <Pressable
              onPress={() => setHeaderMenuOpen((v) => !v)}
              accessibilityLabel="More chat options"
              style={styles.iconBtn}
            >
              <MaterialIcons name="more-vert" size={22} color="#F5F5F5" />
            </Pressable>
          </View>
        </GlassSurface>

        {/* Pinned Message Banner */}
        {pinnedMessage && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.pinnedBar}>
            <MaterialIcons name="push-pin" size={16} color="#00D68F" />
            <Text style={styles.pinnedText} numberOfLines={1}>
              {pinnedMessage.text}
            </Text>
          </GlassSurface>
        )}

        {/* Messages List */}
        <FlatList
          ref={listRef}
          data={chat.messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <GlassSurface glassEnabled={glassEnabled} style={styles.datePill}>
              <Text style={styles.datePillText}>TODAY</Text>
            </GlassSurface>
          }
          renderItem={({ item, index }) => {
            const isMe = item.sender === "me";
            const prevMsg = index > 0 ? chat.messages[index - 1] : undefined;
            const nextMsg =
              index < chat.messages.length - 1
                ? chat.messages[index + 1]
                : undefined;
            const samePrev = prevMsg?.sender === item.sender;
            const sameNext = nextMsg?.sender === item.sender;
            const isLastReadOutgoing =
              isMe &&
              item.status === "read" &&
              index === chat.messages.length - 1;
            const groupRadiusStyle = isMe
              ? {
                  borderRadius: 22,
                  borderTopRightRadius: samePrev ? 6 : 22,
                  borderBottomRightRadius: sameNext ? 6 : 22,
                }
              : {
                  borderRadius: 22,
                  borderTopLeftRadius: samePrev ? 6 : 22,
                  borderBottomLeftRadius: sameNext ? 6 : 22,
                };
            const handleBubblePress = () => {
              const now = Date.now();
              if (
                lastTapRef.current &&
                lastTapRef.current.id === item.id &&
                now - lastTapRef.current.time < 280
              ) {
                lastTapRef.current = null;
                reactToMessage(chat.id, item.id, "❤️");
                return;
              }
              lastTapRef.current = { id: item.id, time: now };
              setTappedTimestampId((prev) =>
                prev === item.id ? null : item.id
              );
            };
            const totalPollVotes =
              item.pollOptions?.reduce((acc, o) => acc + o.votes, 0) ?? 0;

            const bubbleContent = (
              <View style={styles.bubbleInner}>
                {item.forwarded && (
                  <View style={styles.forwardedRow}>
                    <MaterialIcons name="forward" size={13} color="#8CF5C5" />
                    <Text style={styles.forwardedText}>
                      Forwarded{item.forwardedFrom ? ` · ${item.forwardedFrom}` : ""}
                    </Text>
                  </View>
                )}

                {item.replyTo && (
                  <Pressable
                    onPress={() => {
                      const idx = chat.messages.findIndex(
                        (m) => m.id === item.replyTo?.messageId
                      );
                      if (idx >= 0) {
                        listRef.current?.scrollToIndex({
                          index: idx,
                          animated: true,
                          viewPosition: 0.5,
                        });
                        setHighlightedMsgId(item.replyTo?.messageId ?? null);
                        setTimeout(() => setHighlightedMsgId(null), 1400);
                      }
                    }}
                    style={styles.replyQuote}
                  >
                    <Text style={styles.replyQuoteSender}>
                      {item.replyTo.senderName}
                    </Text>
                    <Text style={styles.replyQuoteText} numberOfLines={1}>
                      {item.replyTo.text}
                    </Text>
                  </Pressable>
                )}

                {item.type === "image" && item.imageUri && (
                  <Pressable onPress={() => setLightboxUri(item.imageUri ?? null)}>
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.msgImage}
                    />
                  </Pressable>
                )}

                {item.type === "document" && (
                  <View style={styles.docCard}>
                    <View style={styles.docIconBox}>
                      <MaterialIcons
                        name="description"
                        size={22}
                        color="#080C0A"
                      />
                    </View>
                    <View style={styles.docMeta}>
                      <Text style={styles.docName} numberOfLines={1}>
                        {item.fileName ?? item.text}
                      </Text>
                      <Text style={styles.docSize}>
                        {(item.fileExt ?? "PDF").toUpperCase()} ·{" "}
                        {item.fileSize ?? "1.4 MB"}
                      </Text>
                    </View>
                  </View>
                )}

                {item.type === "voice" && (
                  <View style={styles.voiceWrap}>
                    <View style={styles.voiceRow}>
                      <Pressable
                        onPress={() =>
                          setPlayingVoiceId(
                            playingVoiceId === item.id ? null : item.id
                          )
                        }
                        style={styles.playBtn}
                      >
                        <MaterialIcons
                          name={
                            playingVoiceId === item.id ? "pause" : "play-arrow"
                          }
                          size={20}
                          color="#080C0A"
                        />
                      </Pressable>
                      <View style={styles.waveform}>
                        {[10, 18, 14, 22, 12, 20, 15, 11, 17, 12].map(
                          (h, idx) => (
                            <View
                              key={idx}
                              style={[
                                styles.waveBar,
                                {
                                  height: h,
                                  opacity:
                                    playingVoiceId === item.id ? 1 : 0.65,
                                },
                              ]}
                            />
                          )
                        )}
                      </View>
                      <Pressable
                        onPress={() =>
                          setVoiceSpeed((s) =>
                            s === "1x" ? "1.5x" : s === "1.5x" ? "2x" : "1x"
                          )
                        }
                        style={styles.speedPill}
                      >
                        <Text style={styles.speedText}>{voiceSpeed}</Text>
                      </Pressable>
                    </View>
                    <View style={styles.voiceBottomRow}>
                      <Text style={styles.voiceDuration}>
                        {playingVoiceId === item.id
                          ? `0:${String(voiceElapsed % 60).padStart(2, "0")} / 0:${String(item.durationSec ?? 12).padStart(2, "0")}`
                          : `0:${String(item.durationSec ?? 12).padStart(2, "0")}`}
                      </Text>
                      {item.transcription && (
                        <Pressable
                          onPress={() =>
                            setTranscribedIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                        >
                          <Text style={styles.transcribeLink}>
                            {transcribedIds[item.id]
                              ? item.transcription
                              : "Transcribe"}
                          </Text>
                        </Pressable>
                      )}
                    </View>
                  </View>
                )}

                {item.type === "poll" && item.pollOptions && (
                  <View style={styles.pollWrap}>
                    <Text style={styles.msgText}>{item.text}</Text>
                    {item.pollOptions.map((opt) => {
                      const pct =
                        totalPollVotes > 0
                          ? Math.round((opt.votes / totalPollVotes) * 100)
                          : 0;
                      return (
                        <Pressable
                          key={opt.id}
                          onPress={() => votePoll(chat.id, item.id, opt.id)}
                          style={styles.pollOption}
                        >
                          <View
                            style={[
                              styles.pollBar,
                              { width: `${pct}%` },
                              opt.votedByMe && styles.pollBarActive,
                            ]}
                          />
                          <Text style={styles.pollLabel}>{opt.label}</Text>
                          <Text style={styles.pollVotes}>{opt.votes}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}

                {item.type === "viewOnce" && (
                  <Pressable
                    disabled={Boolean(item.viewOnceOpened)}
                    onPress={() => {
                      setViewOnceViewer(item);
                      markViewOnceOpened(chat.id, item.id);
                    }}
                    style={styles.viewOnceRow}
                  >
                    <MaterialIcons
                      name={
                        item.viewOnceOpened ? "check-circle-outline" : "looks-one"
                      }
                      size={20}
                      color={item.viewOnceOpened ? "#A3A3A3" : "#00D68F"}
                    />
                    <Text style={styles.msgText}>
                      {item.viewOnceOpened
                        ? "Opened"
                        : item.viewOnceKind === "voice"
                          ? "View once voice"
                          : "View once photo"}
                    </Text>
                  </Pressable>
                )}

                {item.type === "event" && item.eventData && (
                  <View style={styles.eventCard}>
                    <Text style={styles.eventTitle}>{item.eventData.title}</Text>
                    <Text style={styles.eventMeta}>
                      {item.eventData.dateText} · {item.eventData.location}
                    </Text>
                    <View style={styles.eventBtns}>
                      <Pressable
                        onPress={() => rsvpEvent(chat.id, item.id, "going")}
                        style={[
                          styles.rsvpBtn,
                          item.eventData.rsvp === "going" &&
                            styles.rsvpBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.rsvpText,
                            item.eventData.rsvp === "going" &&
                              styles.rsvpTextActive,
                          ]}
                        >
                          Going ({item.eventData.goingCount})
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => rsvpEvent(chat.id, item.id, "maybe")}
                        style={[
                          styles.rsvpBtn,
                          item.eventData.rsvp === "maybe" &&
                            styles.rsvpBtnActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.rsvpText,
                            item.eventData.rsvp === "maybe" &&
                              styles.rsvpTextActive,
                          ]}
                        >
                          Maybe
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}

                {item.type === "text" && (
                  <AppleEmojiText
                    text={item.text}
                    emojiSize={19}
                    style={[
                      styles.msgText,
                      item.deletedForEveryone && styles.deletedText,
                    ]}
                  />
                )}

                <View
                  style={[
                    styles.msgFooter,
                    tappedTimestampId !== item.id && { opacity: 0.72 },
                  ]}
                >
                  {item.edited && <Text style={styles.editedTag}>Edited</Text>}
                  {item.starred && (
                    <MaterialIcons name="star" size={12} color="#FACC15" />
                  )}
                  {(tappedTimestampId === item.id || item.edited || item.starred) && (
                    <Text style={styles.msgTime}>{item.time}</Text>
                  )}
                  {isMe && !item.deletedForEveryone && !isLastReadOutgoing && (
                    <MaterialIcons
                      name={item.status === "sent" ? "check" : "done-all"}
                      size={13}
                      color={item.status === "read" ? "#38BDF8" : "#E5E5E5"}
                    />
                  )}
                </View>

                {item.reactions && item.reactions.length > 0 && (
                  <View style={styles.reactionsPill}>
                    {item.reactions.map((em, rIdx) => (
                      <AppleEmojiIcon key={`${em}-${rIdx}`} emoji={em} size={14} />
                    ))}
                  </View>
                )}
              </View>
            );

            return (
              <SwipeableMessageRow
                onReply={() =>
                  setReplyTo({
                    messageId: item.id,
                    senderName: isMe ? "You" : chat.name,
                    text: item.text,
                  })
                }
              >
                <Animated.View
                  entering={FadeInUp.duration(200)}
                  style={[
                    styles.bubbleRow,
                    isMe ? styles.bubbleRowRight : styles.bubbleRowLeft,
                    { marginBottom: sameNext ? 2 : 12 },
                  ]}
                >
                  {!isMe && (
                    <View style={{ width: 26, marginRight: 6, justifyContent: "flex-end" }}>
                      {!sameNext && (
                        <Image
                          source={{ uri: chat.avatar }}
                          style={{ width: 24, height: 24, borderRadius: 12 }}
                        />
                      )}
                    </View>
                  )}
                  <View style={{ maxWidth: "80%" }}>
                    <Pressable
                      onPress={handleBubblePress}
                      onLongPress={() => setActionMsg(item)}
                    >
                      {isMe ? (
                        <LinearGradient
                          colors={[
                            "rgba(0, 214, 143, 0.34)",
                            "rgba(8, 127, 91, 0.48)",
                          ]}
                          style={[
                            styles.bubbleBase,
                            styles.sentBubble,
                            groupRadiusStyle,
                            highlightedMsgId === item.id && styles.highlightedBubble,
                          ]}
                        >
                        {bubbleContent}
                      </LinearGradient>
                    ) : (
                      <View
                        style={[
                          styles.bubbleBase,
                          styles.receivedBubble,
                          groupRadiusStyle,
                          highlightedMsgId === item.id && styles.highlightedBubble,
                        ]}
                      >
                        {bubbleContent}
                      </View>
                    )}
                    </Pressable>
                    {isLastReadOutgoing && (
                      <Text
                        style={{
                          color: "#A3AEA7",
                          fontSize: 11,
                          fontWeight: "500",
                          alignSelf: "flex-end",
                          marginTop: 3,
                          marginRight: 4,
                        }}
                      >
                        Seen
                      </Text>
                    )}
                  </View>
                </Animated.View>
              </SwipeableMessageRow>
            );
          }}
        />

        {/* Group Voice Chat Pinned Hangout Bar */}
        {chat.isGroup && groupVoiceChatName === chat.name && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.voiceHangout}>
            <View style={styles.hangoutLeft}>
              <MaterialIcons name="graphic-eq" size={20} color="#00D68F" />
              <Text style={styles.hangoutText}>
                Voice hangout · 3 members active
              </Text>
            </View>
            <Pressable
              onPress={() => setGroupVoiceChatName(null)}
              style={styles.hangoutLeave}
            >
              <Text style={styles.hangoutLeaveText}>Leave</Text>
            </Pressable>
          </GlassSurface>
        )}

        {/* Reply / Edit Preview Bar */}
        {(replyTo || editingMsgId) && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.replyBanner}>
            <View style={styles.replyBannerBody}>
              <Text style={styles.replyBannerTitle}>
                {editingMsgId
                  ? "Editing message"
                  : `Replying to ${replyTo?.senderName}`}
              </Text>
              <Text style={styles.replyBannerText} numberOfLines={1}>
                {replyTo?.text ?? draft}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                setReplyTo(null);
                setEditingMsgId(null);
                setDraft("");
              }}
            >
              <MaterialIcons name="close" size={18} color="#A3A3A3" />
            </Pressable>
          </GlassSurface>
        )}

        {/* 4x2 Attachment Tray */}
        {attachOpen && (
          <GlassSurface glassEnabled={glassEnabled} style={styles.attachTray}>
            {[
              { label: "Photo", icon: "photo-library" as const, color: "#38BDF8", onPress: handlePickPhoto },
              { label: "Video", icon: "videocam" as const, color: "#A855F7", onPress: handlePickPhoto },
              { label: "File", icon: "insert-drive-file" as const, color: "#00D68F", onPress: () => { setAttachOpen(false); sendMessage(chat.id, { sender: "me", type: "document", text: "Design_Spec_v2.pdf", fileName: "Design_Spec_v2.pdf", fileExt: "PDF", fileSize: "2.4 MB" }); } },
              { label: "Location", icon: "location-on" as const, color: "#00D68F", onPress: () => { setAttachOpen(false); sendMessage(chat.id, { sender: "me", type: "text", text: "📍 San Francisco, CA" }); } },
              { label: "Contact", icon: "person" as const, color: "#F59E0B", onPress: () => { setAttachOpen(false); sendMessage(chat.id, { sender: "me", type: "text", text: "👤 Mahsa Nasiri (@mahsa.studio)" }); } },
              { label: "Poll", icon: "poll" as const, color: "#FACC15", onPress: handleSendPoll },
              { label: "Audio", icon: "audiotrack" as const, color: "#EC4899", onPress: () => { setAttachOpen(false); handleSendVoiceNote(); } },
              { label: viewOnceMode ? "View 1x On" : "View Once", icon: "looks-one" as const, color: viewOnceMode ? "#00D68F" : "#A3A3A3", onPress: () => setViewOnceMode((v) => !v) },
            ].map((tile) => (
              <Pressable key={tile.label} onPress={tile.onPress} style={styles.attachItem}>
                <View style={styles.attachIconCircle}>
                  <MaterialIcons name={tile.icon} size={22} color={tile.color} />
                </View>
                <Text style={styles.attachLabel}>{tile.label}</Text>
              </Pressable>
            ))}
          </GlassSurface>
        )}

        {/* Floating Scroll-to-Bottom Pill */}
        {showScrollBottom && (
          <Pressable
            onPress={() => listRef.current?.scrollToEnd({ animated: true })}
            style={{
              position: "absolute",
              right: 16,
              bottom: emojiOpen ? 372 : 84,
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: "rgba(16, 23, 19, 0.92)",
              borderWidth: 1,
              borderColor: "rgba(0, 214, 143, 0.35)",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 25,
            }}
            accessibilityLabel="Scroll to latest message"
          >
            <MaterialIcons name="keyboard-arrow-down" size={22} color="#00D68F" />
          </Pressable>
        )}

        {/* Composer */}
        <View
          style={[
            styles.composerRow,
            {
              paddingBottom:
                emojiOpen || reactPickerMsgId !== null
                  ? 8
                  : Math.max(insets.bottom, 16),
            },
          ]}
        >
          <View style={styles.composerOuterWrap}>
            <View style={styles.composerBorderWrap}>
              <Animated.View
                pointerEvents="none"
                style={[styles.runningBeamWrap, runningBeamStyle]}
              >
                <LinearGradient
                  colors={[
                    "transparent",
                    "rgba(0, 214, 143, 0.95)",
                    "rgba(56, 189, 248, 0.95)",
                    "transparent",
                  ]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.runningBeamGradient}
                />
              </Animated.View>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.composerInputWrap}
              >
              <Pressable
                onPress={() => {
                  setEmojiOpen(false);
                  setAttachOpen((v) => !v);
                }}
              >
                <MaterialIcons name="add" size={22} color="#A3A3A3" />
              </Pressable>
              <Pressable
                onPress={() => {
                  setAttachOpen(false);
                  setEmojiOpen((v) => {
                    const next = !v;
                    if (next) Keyboard.dismiss();
                    return next;
                  });
                }}
                accessibilityLabel="Open iOS emoji picker"
              >
                <MaterialIcons
                  name="emoji-emotions"
                  size={21}
                  color={emojiOpen ? "#00D68F" : "#A3A3A3"}
                />
              </Pressable>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                onFocus={() => setEmojiOpen(false)}
                multiline
                placeholder={
                  isRecording ? "Recording voice note..." : "Message..."
                }
                placeholderTextColor="rgba(245, 245, 245, 0.65)"
                style={styles.composerInput}
              />
            </GlassSurface>
            </View>
          </View>

          <Animated.View style={sendBtnAnimStyle}>
            <Pressable
              onPress={draft.trim() ? handleSend : handleSendVoiceNote}
              onLongPress={() => setIsRecording(true)}
              style={styles.sendBtn}
            >
              <MaterialIcons
                name={draft.trim() ? "send" : isRecording ? "stop" : "mic"}
                size={22}
                color="#0A0A0A"
              />
            </Pressable>
          </Animated.View>
        </View>

        {/* Docked Apple iOS Emoji Picker Tray (below composer) */}
        <AppleEmojiPicker
          visible={emojiOpen || reactPickerMsgId !== null}
          onClose={() => {
            setEmojiOpen(false);
            setReactPickerMsgId(null);
          }}
          closeOnSelect={reactPickerMsgId !== null}
          glassEnabled={glassEnabled}
          onBackspace={() =>
            setDraft((prev) => Array.from(prev).slice(0, -1).join(""))
          }
          onSelectEmoji={(em) => {
            if (reactPickerMsgId) {
              reactToMessage(chat.id, reactPickerMsgId, em);
              setReactPickerMsgId(null);
              return;
            }
            setDraft((prev) => `${prev}${em}`);
          }}
        />
      </KeyboardAvoidingView>

      {/* Long-Press Message Action Menu */}
      {actionMsg && (
        <Animated.View entering={FadeIn.duration(150)} style={styles.menuBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setActionMsg(null)}
          />
          <GlassSurface
            glassEnabled={glassEnabled}
            intensity={60}
            style={styles.actionMenu}
          >
            <View style={styles.emojiRow}>
              {QUICK_REACTIONS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => {
                    reactToMessage(chat.id, actionMsg.id, emoji);
                    setActionMsg(null);
                  }}
                  style={styles.emojiBtn}
                >
                  <AppleEmojiIcon emoji={emoji} size={24} />
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={() => {
                setReplyTo({
                  messageId: actionMsg.id,
                  senderName:
                    actionMsg.sender === "me" ? "You" : chat.name,
                  text: actionMsg.text,
                });
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="reply" size={18} color="#F5F5F5" />
              <Text style={styles.menuOptionText}>Reply</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                showToast("Message copied");
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="content-copy" size={18} color="#F5F8F6" />
              <Text style={styles.menuOptionText}>Copy</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setForwardMsg(actionMsg);
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="forward" size={18} color="#00D68F" />
              <Text style={styles.menuOptionText}>Forward</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                toggleStarMessage(chat.id, actionMsg.id);
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="star" size={18} color="#FACC15" />
              <Text style={styles.menuOptionText}>
                {actionMsg.starred ? "Unstar" : "Star"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                togglePinMessage(chat.id, actionMsg.id);
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="push-pin" size={18} color="#00D68F" />
              <Text style={styles.menuOptionText}>
                {actionMsg.pinned ? "Unpin" : "Pin to top"}
              </Text>
            </Pressable>
            {canEdit(actionMsg) && (
              <Pressable
                onPress={() => {
                  setEditingMsgId(actionMsg.id);
                  setDraft(actionMsg.text);
                  setActionMsg(null);
                }}
                style={styles.menuOption}
              >
                <MaterialIcons name="edit" size={18} color="#F5F5F5" />
                <Text style={styles.menuOptionText}>Edit</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                deleteMessage(chat.id, actionMsg.id, true);
                setActionMsg(null);
              }}
              style={styles.menuOption}
            >
              <MaterialIcons name="delete" size={18} color="#FF4D5E" />
              <Text style={[styles.menuOptionText, { color: "#FF4D5E" }]}>
                Delete for everyone
              </Text>
            </Pressable>
          </GlassSurface>
        </Animated.View>
      )}

      {/* Forward Message Modal */}
      {forwardMsg && (
        <Animated.View entering={FadeIn.duration(150)} style={styles.menuBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setForwardMsg(null)}
          />
          <GlassSurface
            glassEnabled={glassEnabled}
            intensity={60}
            style={styles.actionMenu}
          >
            <Text style={styles.forwardTitle}>Forward to...</Text>
            {chats
              .filter((c) => c.id !== chat.id)
              .map((target) => (
                <Pressable
                  key={target.id}
                  onPress={() => {
                    sendMessage(target.id, {
                      sender: "me",
                      type: forwardMsg.type === "voice" ? "text" : forwardMsg.type,
                      text: forwardMsg.text,
                      imageUri: forwardMsg.imageUri,
                      fileName: forwardMsg.fileName,
                      fileSize: forwardMsg.fileSize,
                      fileExt: forwardMsg.fileExt,
                      forwarded: true,
                      forwardedFrom: chat.name,
                    });
                    setForwardMsg(null);
                    showToast(`Forwarded to ${target.name}`);
                  }}
                  style={styles.menuOption}
                >
                  <Image
                    source={{ uri: target.avatar }}
                    style={styles.forwardAvatar}
                  />
                  <Text style={styles.menuOptionText}>{target.name}</Text>
                </Pressable>
              ))}
          </GlassSurface>
        </Animated.View>
      )}

      {toastText && (
        <View style={styles.toastPill}>
          <Text style={styles.toastText}>{toastText}</Text>
        </View>
      )}

      {/* View Once Fullscreen Viewer */}
      {viewOnceViewer && (
        <View style={styles.viewOnceModal}>
          <Pressable
            onPress={() => setViewOnceViewer(null)}
            style={styles.viewOnceClose}
          >
            <MaterialIcons name="close" size={26} color="#FFFFFF" />
          </Pressable>
          {viewOnceViewer.imageUri ? (
            <Image
              source={{ uri: viewOnceViewer.imageUri }}
              style={styles.viewOnceImage}
              resizeMode="contain"
            />
          ) : (
            <Text style={styles.viewOnceText}>
              Playing View-Once Voice Note...
            </Text>
          )}
        </View>
      )}

      {/* Fullscreen Image Lightbox */}
      {lightboxUri && (
        <View style={styles.viewOnceModal}>
          <Pressable
            onPress={() => setLightboxUri(null)}
            style={styles.viewOnceClose}
          >
            <MaterialIcons name="close" size={26} color="#FFFFFF" />
          </Pressable>
          <Image
            source={{ uri: lightboxUri }}
            style={styles.viewOnceImage}
            resizeMode="contain"
          />
        </View>
      )}

      <ChatInfoSheet
        chat={chat}
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        glassEnabled={glassEnabled}
        onToggleLock={toggleChatLock}
        onToggleMute={toggleChatMute}
        onSetDisappearing={setDisappearingTimer}
      />

      {/* Right-Side 3-Dots Pop-Out Menu */}
      {headerMenuOpen && (
        <Animated.View
          entering={FadeIn.duration(140)}
          style={styles.sideMenuBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setHeaderMenuOpen(false)}
          />
          <Animated.View
            entering={SlideInRight.duration(220).springify()}
            style={[styles.sideMenuWrap, { top: insets.top + 66 }]}
          >
            <GlassSurface
              glassEnabled={glassEnabled}
              intensity={60}
              style={styles.sideMenuCard}
            >
              <Pressable
                onPress={() => {
                  setHeaderMenuOpen(false);
                  setInfoOpen(true);
                }}
                style={styles.sideMenuItem}
              >
                <Text style={styles.sideMenuText}>
                  {chat.isGroup ? "Group info" : "View contact"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setHeaderMenuOpen(false);
                  setInfoOpen(true);
                }}
                style={styles.sideMenuItem}
              >
                <Text style={styles.sideMenuText}>Media, links and docs</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  toggleChatMute(chat.id);
                  setHeaderMenuOpen(false);
                }}
                style={styles.sideMenuItem}
              >
                <Text style={styles.sideMenuText}>
                  {chat.isMuted ? "Unmute notifications" : "Mute notifications"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setHeaderMenuOpen(false);
                  setInfoOpen(true);
                }}
                style={styles.sideMenuItem}
              >
                <Text style={styles.sideMenuText}>Disappearing messages</Text>
              </Pressable>
            </GlassSurface>
          </Animated.View>
        </Animated.View>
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
    zIndex: 40,
    backgroundColor: "#080C0A",
  },
  flex1: { flex: 1 },
  header: {
    marginHorizontal: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrap: { position: "relative" },
  avatar: { width: 40, height: 40, borderRadius: 9999 },
  onlineDot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    borderWidth: 2,
    borderColor: "#121212",
  },
  titleWrap: { flex: 1 },
  headerName: { color: "#F5F5F5", fontSize: 16, fontWeight: "600" },
  headerSub: { color: "#00D68F", fontSize: 12, marginTop: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 2 },
  pinnedBar: {
    marginHorizontal: 12,
    marginTop: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pinnedText: { color: "#F5F5F5", fontSize: 13, flex: 1 },
  messagesList: { paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  datePill: {
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginBottom: 4,
  },
  datePillText: {
    color: "#A3AEA7",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  swipeReplyIcon: {
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  bubbleRow: { maxWidth: "82%" },
  bubbleRowLeft: { alignSelf: "flex-start" },
  bubbleRowRight: { alignSelf: "flex-end" },
  bubbleBase: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sentBubble: {
    borderBottomRightRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  receivedBubble: {
    borderBottomLeftRadius: 6,
    backgroundColor: "#101713",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.10)",
  },
  highlightedBubble: {
    borderColor: "rgba(255, 255, 255, 0.45)",
    borderWidth: 1.5,
  },
  bubbleInner: { gap: 4 },
  forwardedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  forwardedText: {
    color: "#8CF5C5",
    fontSize: 11,
    fontStyle: "italic",
    fontWeight: "500",
  },
  docCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(8, 12, 10, 0.45)",
    borderRadius: 12,
    padding: 10,
    minWidth: 210,
  },
  docIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  docMeta: { flex: 1 },
  docName: { color: "#F5F8F6", fontSize: 14, fontWeight: "600" },
  docSize: { color: "#A3AEA7", fontSize: 11.5, marginTop: 1 },
  voiceBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  voiceDuration: {
    color: "#A3AEA7",
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  replyQuote: {
    borderLeftWidth: 3,
    borderLeftColor: "#00D68F",
    paddingLeft: 8,
    marginBottom: 4,
  },
  replyQuoteSender: { color: "#00D68F", fontSize: 11, fontWeight: "600" },
  replyQuoteText: { color: "#D4D4D4", fontSize: 12 },
  msgImage: { width: 210, height: 150, borderRadius: 14 },
  msgText: { color: "#F5F5F5", fontSize: 15, lineHeight: 20 },
  deletedText: { fontStyle: "italic", color: "#A3A3A3" },
  msgFooter: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    marginTop: 2,
  },
  editedTag: { color: "#D4D4D4", fontSize: 10 },
  msgTime: { color: "rgba(255,255,255,0.75)", fontSize: 11 },
  reactionsPill: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderRadius: 9999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  reactionsText: { fontSize: 12 },
  voiceWrap: { gap: 6, minWidth: 200 },
  voiceRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  waveform: { flex: 1, flexDirection: "row", alignItems: "center", gap: 3 },
  waveBar: { width: 3, borderRadius: 2, backgroundColor: "#FFFFFF" },
  speedPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  speedText: { color: "#FFFFFF", fontSize: 11, fontWeight: "600" },
  transcribeLink: { color: "#00D68F", fontSize: 12, fontWeight: "500" },
  pollWrap: { gap: 6, minWidth: 210 },
  pollOption: {
    height: 34,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  pollBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  pollBarActive: { backgroundColor: "rgba(0, 214, 143, 0.35)" },
  pollLabel: { color: "#FFFFFF", fontSize: 13, fontWeight: "500" },
  pollVotes: { color: "#E5E5E5", fontSize: 12 },
  viewOnceRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  eventCard: { gap: 6, minWidth: 210 },
  eventTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  eventMeta: { color: "#D4D4D4", fontSize: 12 },
  eventBtns: { flexDirection: "row", gap: 8, marginTop: 4 },
  rsvpBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  rsvpBtnActive: { backgroundColor: "#00D68F" },
  rsvpText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  rsvpTextActive: { color: "#0A0A0A" },
  voiceHangout: {
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  hangoutLeft: { flexDirection: "row", alignItems: "center", gap: 8 },
  hangoutText: { color: "#F5F5F5", fontSize: 13, fontWeight: "500" },
  hangoutLeave: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: "#FF4D5E",
  },
  hangoutLeaveText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  replyBanner: {
    marginHorizontal: 12,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  replyBannerBody: { flex: 1 },
  replyBannerTitle: { color: "#00D68F", fontSize: 12, fontWeight: "600" },
  replyBannerText: { color: "#D4D4D4", fontSize: 13 },
  attachTray: {
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 14,
    borderRadius: 22,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },
  attachItem: { width: "24%", alignItems: "center", gap: 6 },
  attachIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  attachLabel: { color: "#F5F5F5", fontSize: 11.5 },
  emojiTray: {
    marginHorizontal: 12,
    marginBottom: 8,
    padding: 10,
    borderRadius: 22,
    gap: 6,
  },
  emojiSectionLabel: {
    color: "#A3A3A3",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  quickReactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  emojiScroll: {
    maxHeight: 170,
  },
  emojiCatSection: {
    gap: 6,
    marginBottom: 10,
  },
  emojiCell: {
    width: "11%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  emojiCellText: { fontSize: 22 },
  appleEmojiImg: { width: 26, height: 26 },
  composerRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 6,
    gap: 8,
  },
  composerOuterWrap: {
    flex: 1,
    position: "relative",
  },
  composerBorderWrap: {
    borderRadius: 26,
    padding: 1.5,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  runningBeamWrap: {
    position: "absolute",
    top: -120,
    left: -40,
    right: -40,
    bottom: -120,
    alignItems: "center",
    justifyContent: "center",
  },
  runningBeamGradient: {
    width: "100%",
    height: 44,
  },
  composerInputWrap: {
    minHeight: 50,
    maxHeight: 110,
    borderRadius: 24.5,
    borderWidth: 0,
    backgroundColor: "#14181D",
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  composerInput: {
    flex: 1,
    color: "#F5F5F5",
    fontSize: 15,
    paddingVertical: 0,
  },
  sendBtn: {
    width: 50,
    height: 50,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  menuBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 55,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionMenu: {
    width: 260,
    borderRadius: 24,
    backgroundColor: "rgba(20, 26, 32, 0.95)",
    padding: 12,
    gap: 6,
  },
  emojiRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  emojiBtn: { padding: 4 },
  emojiText: { fontSize: 22 },
  menuOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  menuOptionText: { color: "#F5F8F6", fontSize: 15, fontWeight: "500" },
  forwardTitle: {
    color: "#F5F8F6",
    fontSize: 15,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingBottom: 4,
  },
  forwardAvatar: { width: 28, height: 28, borderRadius: 9999 },
  toastPill: {
    position: "absolute",
    bottom: 92,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    zIndex: 70,
  },
  toastText: { color: "#080C0A", fontSize: 13, fontWeight: "700" },
  viewOnceModal: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 60,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
  viewOnceClose: { position: "absolute", top: 48, right: 20, zIndex: 2 },
  viewOnceImage: { width: "100%", height: "80%" },
  viewOnceText: { color: "#FFFFFF", fontSize: 18 },
  wallpaperOrbTop: {
    position: "absolute",
    top: 80,
    right: -60,
    width: 260,
    height: 260,
    borderRadius: 9999,
  },
  wallpaperOrbBottom: {
    position: "absolute",
    bottom: 90,
    left: -70,
    width: 280,
    height: 280,
    borderRadius: 9999,
  },
  sideMenuBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 58,
  },
  sideMenuWrap: {
    position: "absolute",
    right: 12,
    width: 220,
  },
  sideMenuCard: {
    borderRadius: 20,
    backgroundColor: "rgba(22, 26, 31, 0.95)",
    paddingVertical: 6,
  },
  sideMenuItem: {
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  sideMenuText: {
    color: "#F5F5F5",
    fontSize: 15.5,
    fontWeight: "400",
  },
});
