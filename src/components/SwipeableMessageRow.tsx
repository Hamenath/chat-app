import React, { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface SwipeableMessageRowProps {
  messageId: string;
  isMe: boolean;
  isActive: boolean;
  onActivate: (id: string | null) => void;
  onReply: () => void;
  onShare: () => void;
  children: React.ReactNode;
}

const MAX_SWIPE = 88;
const THRESHOLD = 42;

export function SwipeableMessageRow({
  messageId,
  isMe,
  isActive,
  onActivate,
  onReply,
  onShare,
  children,
}: SwipeableMessageRowProps) {
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (!isActive && translateX.value !== 0) {
      translateX.value = withSpring(0, { damping: 18, stiffness: 220 });
    }
  }, [isActive, translateX]);

  const pan = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((e) => {
      if (isMe) {
        const next = Math.max(-MAX_SWIPE, Math.min(0, e.translationX));
        translateX.value = next;
      } else {
        const next = Math.min(MAX_SWIPE, Math.max(0, e.translationX));
        translateX.value = next;
      }
    })
    .onEnd(() => {
      const target = isMe ? -MAX_SWIPE : MAX_SWIPE;
      if (Math.abs(translateX.value) >= THRESHOLD) {
        translateX.value = withSpring(target, { damping: 16, stiffness: 200 });
        runOnJS(onActivate)(messageId);
      } else {
        translateX.value = withSpring(0, { damping: 16, stiffness: 200 });
        runOnJS(onActivate)(null);
      }
    });

  const bubbleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const actionsAnimStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, Math.abs(translateX.value) / THRESHOLD);
    return {
      opacity: progress,
      transform: [{ scale: 0.75 + 0.25 * progress }],
    };
  });

  const closeAndRun = (fn: () => void) => {
    translateX.value = withSpring(0, { damping: 18, stiffness: 220 });
    onActivate(null);
    fn();
  };

  return (
    <View style={styles.rowContainer}>
      {/* Compact Reply & Share Action Buttons */}
      <Animated.View
        pointerEvents={isActive ? "auto" : "none"}
        style={[
          styles.actionsWrap,
          isMe ? styles.actionsRight : styles.actionsLeft,
          actionsAnimStyle,
        ]}
      >
        <Pressable
          onPress={() => closeAndRun(onReply)}
          accessibilityLabel="Reply to message"
          style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
        >
          <MaterialIcons name="reply" size={18} color="#080C0A" />
        </Pressable>
        <Pressable
          onPress={() => closeAndRun(onShare)}
          accessibilityLabel="Share or forward message"
          style={({ pressed }) => [
            styles.actionBtn,
            styles.shareBtn,
            pressed && styles.pressed,
          ]}
        >
          <MaterialIcons name="forward" size={18} color="#F5F8F6" />
        </Pressable>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.bubbleClip, bubbleAnimStyle]}>
          {children}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  rowContainer: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
    justifyContent: "center",
  },
  bubbleClip: {
    width: "100%",
  },
  actionsWrap: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 2,
  },
  actionsLeft: {
    left: 4,
  },
  actionsRight: {
    right: 4,
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  shareBtn: {
    backgroundColor: "#17211B",
    borderWidth: 1,
    borderColor: "rgba(0, 214, 143, 0.35)",
  },
  pressed: {
    transform: [{ scale: 0.92 }],
  },
});
