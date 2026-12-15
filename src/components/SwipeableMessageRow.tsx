import React from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface SwipeableMessageRowProps {
  onReply: () => void;
  children: React.ReactNode;
}

const MAX_SWIPE = 68;
const THRESHOLD = 42;

/**
 * WhatsApp-style swipe-right-to-reply wrapper:
 * clamps horizontal translation within the row, shows a subtle emerald reply arrow,
 * triggers Reply on threshold release, and springs smoothly back to 0.
 */
export function SwipeableMessageRow({
  onReply,
  children,
}: SwipeableMessageRowProps) {
  const translateX = useSharedValue(0);
  const triggered = useSharedValue(false);

  const pan = Gesture.Pan()
    .activeOffsetX([16, 999])
    .failOffsetY([-12, 12])
    .onStart(() => {
      triggered.value = false;
    })
    .onUpdate((e) => {
      const next = Math.min(MAX_SWIPE, Math.max(0, e.translationX));
      translateX.value = next;
      if (next >= THRESHOLD && !triggered.value) {
        triggered.value = true;
      }
    })
    .onEnd(() => {
      if (translateX.value >= THRESHOLD || triggered.value) {
        runOnJS(onReply)();
      }
      translateX.value = withSpring(0, { damping: 18, stiffness: 240 });
      triggered.value = false;
    });

  const bubbleAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const replyArrowStyle = useAnimatedStyle(() => {
    const progress = Math.min(1, translateX.value / THRESHOLD);
    return {
      opacity: progress,
      transform: [
        { scale: 0.6 + 0.4 * progress },
        { translateX: Math.min(10, progress * 10) },
      ],
    };
  });

  return (
    <View style={styles.rowContainer}>
      <Animated.View
        pointerEvents="none"
        style={[styles.replyBadge, replyArrowStyle]}
      >
        <MaterialIcons name="reply" size={18} color="#080C0A" />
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
  replyBadge: {
    position: "absolute",
    left: 6,
    width: 32,
    height: 32,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
});
