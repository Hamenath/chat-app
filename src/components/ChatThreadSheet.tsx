import React, { useRef, useState } from "react";
import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Animated, {
  FadeInUp,
  SlideInRight,
  SlideOutRight,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatItem, MessageItem } from "../data/chats";
import { GlassSurface } from "./GlassSurface";

interface ChatThreadSheetProps {
  chat: ChatItem | null;
  onClose: () => void;
  onSendMessage: (chatId: string, text: string) => void;
  onStartCall: (type: "voice" | "video") => void;
  glassEnabled: boolean;
}

export function ChatThreadSheet({
  chat,
  onClose,
  onSendMessage,
  onStartCall,
  glassEnabled,
}: ChatThreadSheetProps) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<MessageItem>>(null);
  const [draft, setDraft] = useState("");

  if (!chat) return null;

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(chat.id, trimmed);
    setDraft("");
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 60);
  };

  const handlePickAttachment = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onSendMessage(chat.id, "📷 Photo");
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 60);
    }
  };

  return (
    <Animated.View
      entering={SlideInRight.duration(280)}
      exiting={SlideOutRight.duration(220)}
      style={styles.overlay}
    >
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Ambient Glows */}
        <View style={styles.topGlow} pointerEvents="none" />
        <View style={styles.bottomGlow} pointerEvents="none" />

        {/* Floating Glass Header */}
        <GlassSurface
          glassEnabled={glassEnabled}
          style={[styles.header, { marginTop: insets.top + 10 }]}
        >
          <View style={styles.headerLeft}>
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
                {chat.online
                  ? "online"
                  : chat.isGroup
                    ? "group conversation"
                    : "last seen recently"}
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => onStartCall("video")}
              accessibilityLabel="Video call"
              style={styles.iconBtn}
            >
              <MaterialIcons name="videocam" size={22} color="#F5F5F5" />
            </Pressable>
            <Pressable
              onPress={() => onStartCall("voice")}
              accessibilityLabel="Voice call"
              style={styles.iconBtn}
            >
              <MaterialIcons name="call" size={20} color="#F5F5F5" />
            </Pressable>
          </View>
        </GlassSurface>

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
          renderItem={({ item }) => {
            const isMe = item.sender === "me";
            return (
              <Animated.View
                entering={FadeInUp.duration(220)}
                style={[
                  styles.bubbleRow,
                  isMe ? styles.bubbleRowRight : styles.bubbleRowLeft,
                ]}
              >
                {isMe ? (
                  <LinearGradient
                    colors={[
                      "rgba(0, 210, 106, 0.72)",
                      "rgba(18, 140, 126, 0.78)",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.bubbleBase, styles.sentBubble]}
                  >
                    <Text style={styles.sentText}>{item.text}</Text>
                    <Text style={styles.sentTime}>{item.time}</Text>
                  </LinearGradient>
                ) : (
                  <GlassSurface
                    glassEnabled={glassEnabled}
                    intensity={28}
                    style={[styles.bubbleBase, styles.receivedBubble]}
                  >
                    <Text style={styles.receivedText}>{item.text}</Text>
                    <Text style={styles.receivedTime}>{item.time}</Text>
                  </GlassSurface>
                )}
              </Animated.View>
            );
          }}
        />

        {/* Composer */}
        <View
          style={[
            styles.composerRow,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <GlassSurface
            glassEnabled={glassEnabled}
            style={styles.composerInputWrap}
          >
            <Pressable
              onPress={handlePickAttachment}
              accessibilityLabel="Add photo from gallery"
            >
              <MaterialIcons name="add" size={22} color="#A3A3A3" />
            </Pressable>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="Message..."
              placeholderTextColor="rgba(245, 245, 245, 0.65)"
              style={styles.composerInput}
              returnKeyType="send"
              onSubmitEditing={handleSend}
            />
          </GlassSurface>

          <Pressable
            onPress={handleSend}
            accessibilityLabel="Send message"
            style={({ pressed }) => [
              styles.sendBtn,
              pressed && styles.sendBtnPressed,
            ]}
          >
            <MaterialIcons
              name={draft.trim() ? "send" : "mic"}
              size={22}
              color="#0A0A0A"
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
    backgroundColor: "#121212",
  },
  flex1: {
    flex: 1,
  },
  topGlow: {
    position: "absolute",
    top: -90,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 9999,
    backgroundColor: "rgba(0, 210, 106, 0.14)",
  },
  bottomGlow: {
    position: "absolute",
    bottom: 60,
    left: -80,
    width: 260,
    height: 260,
    borderRadius: 9999,
    backgroundColor: "rgba(18, 140, 126, 0.16)",
  },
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
    width: 38,
    height: 38,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarWrap: {
    position: "relative",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 9999,
  },
  onlineDot: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    borderWidth: 2,
    borderColor: "#121212",
  },
  titleWrap: {
    flex: 1,
  },
  headerName: {
    color: "#F5F5F5",
    fontSize: 16,
    fontWeight: "600",
  },
  headerSub: {
    color: "#00D26A",
    fontSize: 12,
    marginTop: 1,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  datePill: {
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginBottom: 6,
  },
  datePillText: {
    color: "#A3A3A3",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
  },
  bubbleRow: {
    maxWidth: "80%",
  },
  bubbleRowLeft: {
    alignSelf: "flex-start",
  },
  bubbleRowRight: {
    alignSelf: "flex-end",
  },
  bubbleBase: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 4,
  },
  sentBubble: {
    borderBottomRightRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(0, 210, 106, 0.35)",
  },
  receivedBubble: {
    borderBottomLeftRadius: 6,
  },
  sentText: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 20,
  },
  sentTime: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 11,
    alignSelf: "flex-end",
    fontVariant: ["tabular-nums"],
  },
  receivedText: {
    color: "#F5F5F5",
    fontSize: 15,
    lineHeight: 20,
  },
  receivedTime: {
    color: "#A3A3A3",
    fontSize: 11,
    alignSelf: "flex-end",
    fontVariant: ["tabular-nums"],
  },
  composerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 8,
  },
  composerInputWrap: {
    flex: 1,
    height: 50,
    borderRadius: 9999,
    paddingHorizontal: 16,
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
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnPressed: {
    transform: [{ scale: 0.92 }],
  },
});
