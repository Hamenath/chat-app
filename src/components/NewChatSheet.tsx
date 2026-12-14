import React from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
  SlideOutDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatItem } from "../data/chats";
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

          <FlatList
            data={chats}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onSelectChat(item.id);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.row,
                  pressed && styles.rowPressed,
                ]}
              >
                <Image source={{ uri: item.avatar }} style={styles.avatar} />
                <View style={styles.rowText}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {item.isGroup ? "Group conversation" : "Tap to message"}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        </GlassSurface>
      </Animated.View>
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
  sheetWrap: {
    maxHeight: "75%",
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: "rgba(18,18,18,0.92)",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.28)",
    alignSelf: "center",
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    color: "#F5F5F5",
    fontSize: 20,
    fontWeight: "600",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 16,
  },
  rowPressed: {
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 9999,
  },
  rowText: {
    flex: 1,
  },
  name: {
    color: "#F5F5F5",
    fontSize: 16,
    fontWeight: "500",
  },
  sub: {
    color: "#A3A3A3",
    fontSize: 13,
    marginTop: 2,
  },
});
