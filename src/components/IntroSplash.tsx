import React, { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

interface IntroSplashProps {
  onFinish: () => void;
}

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const logoScale = useSharedValue(0.72);
  const logoOpacity = useSharedValue(0);
  const ringScale = useSharedValue(0.85);
  const ringOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(14);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 420 });
    logoScale.value = withSpring(1, { damping: 12, stiffness: 140 });

    ringOpacity.value = withDelay(
      180,
      withSequence(
        withTiming(0.55, { duration: 450 }),
        withTiming(0.15, { duration: 550 })
      )
    );
    ringScale.value = withDelay(180, withTiming(1.35, { duration: 950 }));

    titleOpacity.value = withDelay(260, withTiming(1, { duration: 420 }));
    titleY.value = withDelay(260, withSpring(0, { damping: 14 }));

    const timer = setTimeout(onFinish, 1650);
    return () => clearTimeout(timer);
  }, [logoOpacity, logoScale, ringOpacity, ringScale, titleOpacity, titleY, onFinish]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ringOpacity.value,
    transform: [{ scale: ringScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  return (
    <Animated.View exiting={FadeOut.duration(320)} style={styles.overlay}>
      <View style={styles.center}>
        <Animated.View style={[styles.pulseRing, ringStyle]} />
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <Image
            source={require("../../assets/icon.png")}
            style={styles.logo}
            resizeMode="cover"
          />
        </Animated.View>
        <Animated.View style={titleStyle}>
          <Text style={styles.brand}>PING</Text>
        </Animated.View>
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
    zIndex: 100,
    backgroundColor: "#080C0A",
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
  },
  pulseRing: {
    position: "absolute",
    top: -12,
    width: 136,
    height: 136,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: "#00D68F",
  },
  logoWrap: {
    width: 112,
    height: 112,
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0, 214, 143, 0.35)",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  brand: {
    color: "#F5F8F6",
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: 8,
  },
});
