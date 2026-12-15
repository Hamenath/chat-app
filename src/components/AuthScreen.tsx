import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { EMERALD_FLOW } from "../theme/goldenEclipse";
import { GlassSurface } from "./GlassSurface";

interface AuthScreenProps {
  onContinueOffline?: () => void;
}

export function AuthScreen({ onContinueOffline }: AuthScreenProps) {
  const insets = useSafeAreaInsets();
  const { signInWithEmail, signUpWithEmail } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const normalizeUsername = (raw: string) => {
    const clean = raw.trim().replace(/^@+/, "").toLowerCase();
    return clean ? `@${clean}` : "";
  };

  const handleForgotPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Enter your email address first to reset your password.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail);
    setSubmitting(false);
    if (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(error.message);
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInfoMsg(`Password reset link sent to ${trimmedEmail}.`);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    if (mode === "signup") {
      if (!fullName.trim()) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setErrorMsg("Please enter your full name.");
        return;
      }
      const rawUser = username.trim().replace(/^@+/, "").toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(rawUser)) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setErrorMsg(
          "@username must be 3-24 lowercase letters, numbers, or underscores."
        );
        return;
      }
      const formattedUsername = `@${rawUser}`;

      setSubmitting(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (isSupabaseConfigured) {
        const { data: existing } = await supabase
          .from("profiles")
          .select("id")
          .eq("username", formattedUsername)
          .maybeSingle<{ id: string }>();

        if (existing) {
          setSubmitting(false);
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          setErrorMsg(`${formattedUsername} is already taken.`);
          return;
        }
      }

      const { error } = await signUpWithEmail(
        trimmedEmail,
        password,
        fullName,
        formattedUsername
      );
      setSubmitting(false);
      if (error) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        setErrorMsg(error.message);
      } else {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      }
      return;
    }

    setSubmitting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { error } = await signInWithEmail(trimmedEmail, password);
    setSubmitting(false);

    if (error) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErrorMsg(error.message);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Subtle Emerald Ambient Glow */}
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 32,
            paddingBottom: Math.max(insets.bottom, 24) + 24,
          },
        ]}
      >
        <Animated.View
          entering={FadeInDown.duration(360)}
          style={styles.brandHeader}
        >
          <View style={styles.logoBox}>
            <Image
              source={require("../../assets/icon.png")}
              style={styles.logoImg}
              resizeMode="cover"
            />
          </View>
          <Text style={styles.brandTitle}>PING</Text>
          <Text style={styles.brandSub}>EMERALD FLOW 2.0</Text>
        </Animated.View>

        <Animated.View entering={FadeIn.duration(320)}>
          <GlassSurface intensity={52} style={styles.authCard}>
            {/* Mode Toggle */}
            <View style={styles.modeSwitch}>
              {(["signin", "signup"] as const).map((tab) => {
                const active = mode === tab;
                return (
                  <Pressable
                    key={tab}
                    onPress={() => {
                      setMode(tab);
                      setErrorMsg(null);
                    }}
                    style={[styles.modePill, active && styles.modePillActive]}
                  >
                    <Text
                      style={[
                        styles.modeText,
                        active && styles.modeTextActive,
                      ]}
                    >
                      {tab === "signin" ? "Sign In" : "Create Account"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Inline Error Banner */}
            {errorMsg && (
              <View style={styles.errorBanner}>
                <MaterialIcons
                  name="error-outline"
                  size={18}
                  color={EMERALD_FLOW.danger}
                />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {mode === "signup" && (
              <>
                <View style={styles.inputWrap}>
                  <MaterialIcons
                    name="person-outline"
                    size={20}
                    color={EMERALD_FLOW.textSecondary}
                  />
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Full Name"
                    placeholderTextColor={EMERALD_FLOW.textMuted}
                    style={styles.input}
                  />
                </View>

                <View style={styles.inputWrap}>
                  <MaterialIcons
                    name="alternate-email"
                    size={20}
                    color={EMERALD_FLOW.primary}
                  />
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    placeholder="username"
                    placeholderTextColor={EMERALD_FLOW.textMuted}
                    style={styles.input}
                  />
                </View>
              </>
            )}

            <View style={styles.inputWrap}>
              <MaterialIcons
                name="mail-outline"
                size={20}
                color={EMERALD_FLOW.textSecondary}
              />
              <TextInput
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                placeholder="Email address"
                placeholderTextColor={EMERALD_FLOW.textMuted}
                style={styles.input}
              />
            </View>

            <View style={styles.inputWrap}>
              <MaterialIcons
                name="lock-outline"
                size={20}
                color={EMERALD_FLOW.textSecondary}
              />
              <TextInput
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Password"
                placeholderTextColor={EMERALD_FLOW.textMuted}
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                accessibilityLabel={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                <MaterialIcons
                  name={showPassword ? "visibility-off" : "visibility"}
                  size={20}
                  color={EMERALD_FLOW.textSecondary}
                />
              </Pressable>
            </View>

            {mode === "signin" && (
              <Pressable
                onPress={() => void handleForgotPassword()}
                disabled={submitting}
                style={{ alignSelf: "flex-end", paddingVertical: 2 }}
              >
                <Text
                  style={{
                    color: EMERALD_FLOW.primary,
                    fontSize: 12.5,
                    fontWeight: "600",
                  }}
                >
                  Forgot Password?
                </Text>
              </Pressable>
            )}

            {infoMsg && (
              <View
                style={{
                  backgroundColor: "rgba(0, 214, 143, 0.14)",
                  borderWidth: 1,
                  borderColor: "rgba(0, 214, 143, 0.35)",
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                }}
              >
                <Text style={{ color: "#8CF5C5", fontSize: 12.5 }}>
                  {infoMsg}
                </Text>
              </View>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={submitting}
              style={({ pressed }) => [
                styles.primaryBtn,
                pressed && styles.pressed,
              ]}
            >
              {submitting ? (
                <ActivityIndicator color={EMERALD_FLOW.onPrimary} />
              ) : (
                <Text style={styles.primaryBtnText}>
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </Text>
              )}
            </Pressable>

            {!isSupabaseConfigured && onContinueOffline && (
              <Pressable
                onPress={onContinueOffline}
                style={styles.offlineBtn}
              >
                <Text style={styles.offlineBtnText}>
                  Continue in Offline Preview
                </Text>
              </Pressable>
            )}
          </GlassSurface>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: EMERALD_FLOW.bgMain,
  },
  glowTop: {
    position: "absolute",
    top: -120,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 9999,
    backgroundColor: "rgba(0, 214, 143, 0.08)",
  },
  glowBottom: {
    position: "absolute",
    bottom: -140,
    left: -90,
    width: 320,
    height: 320,
    borderRadius: 9999,
    backgroundColor: "rgba(8, 127, 91, 0.10)",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 24,
  },
  brandHeader: {
    alignItems: "center",
    gap: 8,
  },
  logoBox: {
    width: 78,
    height: 78,
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
  },
  logoImg: {
    width: "100%",
    height: "100%",
  },
  brandTitle: {
    color: EMERALD_FLOW.textPrimary,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: 7,
    marginTop: 4,
  },
  brandSub: {
    color: EMERALD_FLOW.primary,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 3,
  },
  authCard: {
    borderRadius: 24,
    padding: 18,
    gap: 12,
  },
  modeSwitch: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 9999,
    padding: 4,
    marginBottom: 4,
  },
  modePill: {
    flex: 1,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  modePillActive: {
    backgroundColor: EMERALD_FLOW.primary,
  },
  modeText: {
    color: EMERALD_FLOW.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },
  modeTextActive: {
    color: EMERALD_FLOW.onPrimary,
    fontWeight: "700",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "rgba(255, 77, 94, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 77, 94, 0.35)",
  },
  errorText: {
    flex: 1,
    color: EMERALD_FLOW.danger,
    fontSize: 13,
    fontWeight: "500",
  },
  inputWrap: {
    height: 50,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: {
    flex: 1,
    color: EMERALD_FLOW.textPrimary,
    fontSize: 15,
    paddingVertical: 0,
  },
  primaryBtn: {
    height: 52,
    borderRadius: 9999,
    backgroundColor: EMERALD_FLOW.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryBtnText: {
    color: EMERALD_FLOW.onPrimary,
    fontSize: 15.5,
    fontWeight: "700",
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  offlineBtn: {
    height: 42,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  offlineBtnText: {
    color: EMERALD_FLOW.textSecondary,
    fontSize: 13.5,
    fontWeight: "600",
  },
});
