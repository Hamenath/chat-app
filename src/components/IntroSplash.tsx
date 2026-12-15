import React, { useEffect, useState } from "react";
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
import { EMERALD_FLOW } from "../theme/goldenEclipse";

interface IntroSplashProps {
  authLoading: boolean;
  onFinish: () => void;
}

export function IntroSplash({ authLoading, onFinish }: IntroSplashProps) {
  const [minElapsed, setMinElapsed] = useState(false);

  const logoScale = useSharedValue(0.55);
  const logoRotate = useSharedValue(-6);
  const logoOpacity = useSharedValue(0);

  const ring1Scale = useSharedValue(0.8);
  const ring1Opacity = useSharedValue(0);
  const ring2Scale = useSharedValue(0.8);
  const ring2Opacity = useSharedValue(0);

  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(18);
  const tagOpacity = useSharedValue(0);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 380 });
    logoScale.value = withSequence(
      withSpring(1.06, { damping: 10, stiffness: 160 }),
      withSpring(1, { damping: 14, stiffness: 140 })
    );
    logoRotate.value = withSpring(0, { damping: 12, stiffness: 120 });

    ring1Opacity.value = withDelay(
      140,
      withSequence(
        withTiming(0.65, { duration: 350 }),
        withTiming(0, { duration: 750 })
      )
    );
    ring1Scale.value = withDelay(140, withTiming(1.65, { duration: 1100 }));

    ring2Opacity.value = withDelay(
      340,
      withSequence(
        withTiming(0.45, { duration: 350 }),
        withTiming(0, { duration: 750 })
      )
    );
    ring2Scale.value = withDelay(340, withTiming(1.9, { duration: 1100 }));

    titleOpacity.value = withDelay(280, withTiming(1, { duration: 420 }));
    titleY.value = withDelay(280, withSpring(0, { damping: 14 }));
    tagOpacity.value = withDelay(480, withTiming(1, { duration: 420 }));

    const timer = setTimeout(() => setMinElapsed(true), 1400);
    return () => clearTimeout(timer);
  }, [
    logoOpacity,
    logoScale,
    logoRotate,
    ring1Opacity,
    ring1Scale,
    ring2Opacity,
    ring2Scale,
    titleOpacity,
    titleY,
    tagOpacity,
  ]);

  useEffect(() => {
    if (minElapsed && !authLoading) {
      onFinish();
    }
  }, [minElapsed, authLoading, onFinish]);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [
      { scale: logoScale.value },
      { rotate: `${logoRotate.value}deg` },
    ],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    opacity: ring1Opacity.value,
    transform: [{ scale: ring1Scale.value }],
  }));

  const ring2Style = useAnimatedStyle(() => ({
    opacity: ring2Opacity.value,
    transform: [{ scale: ring2Scale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const tagStyle = useAnimatedStyle(() => ({
    opacity: tagOpacity.value,
  }));

  return (
    <Animated.View exiting={FadeOut.duration(340)} style={styles.overlay}>
      <View style={styles.center}>
        <Animated.View style={[styles.pulseRing, ring2Style]} />
        <Animated.View style={[styles.pulseRing, ring1Style]} />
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
        <Animated.View style={tagStyle}>
          <Text style={styles.tagline}>EMERALD FLOW</Text>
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
    backgroundColor: EMERALD_FLOW.bgMain,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  pulseRing: {
    position: "absolute",
    top: -12,
    width: 136,
    height: 136,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: EMERALD_FLOW.primary,
  },
  logoWrap: {
    width: 112,
    height: 112,
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  brand: {
    color: EMERALD_FLOW.textPrimary,
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: 9,
    marginTop: 6,
  },
  tagline: {
    color: EMERALD_FLOW.primary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 4,
  },
});
