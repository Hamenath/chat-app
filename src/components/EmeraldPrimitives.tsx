import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { EMERALD_FLOW } from "../theme/goldenEclipse";
import { GlassSurface } from "./GlassSurface";

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export function AppHeader({ title, onBack, rightElement }: AppHeaderProps) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <MaterialIcons
            name="arrow-back"
            size={22}
            color={EMERALD_FLOW.textPrimary}
          />
        </Pressable>
      ) : (
        <View style={styles.iconSpacer} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      {rightElement ?? <View style={styles.iconSpacer} />}
    </View>
  );
}

export function GlassButton({
  label,
  onPress,
  variant = "primary",
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "ghost" | "danger";
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.btnBase,
        variant === "primary" && styles.btnPrimary,
        variant === "ghost" && styles.btnGhost,
        variant === "danger" && styles.btnDanger,
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.btnText,
          variant === "primary" ? styles.btnTextDark : styles.btnTextLight,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function EmptyState({
  icon = "search",
  title,
  subtitle,
  glassEnabled = true,
}: {
  icon?: keyof typeof MaterialIcons.glyphMap;
  title: string;
  subtitle: string;
  glassEnabled?: boolean;
}) {
  return (
    <View style={styles.emptyWrap}>
      <GlassSurface glassEnabled={glassEnabled} style={styles.emptyIcon}>
        <MaterialIcons
          name={icon}
          size={28}
          color={EMERALD_FLOW.textSecondary}
        />
      </GlassSurface>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptySub}>{subtitle}</Text>
    </View>
  );
}

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <View style={styles.emptyWrap}>
      <ActivityIndicator size="large" color={EMERALD_FLOW.primary} />
      <Text style={styles.emptySub}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 44,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSpacer: { width: 40, height: 40 },
  headerTitle: {
    color: EMERALD_FLOW.textPrimary,
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
    textAlign: "center",
  },
  btnBase: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimary: { backgroundColor: EMERALD_FLOW.primary },
  btnGhost: {
    backgroundColor: EMERALD_FLOW.elevatedSurface,
    borderWidth: 1,
    borderColor: EMERALD_FLOW.glassBorder,
  },
  btnDanger: { backgroundColor: EMERALD_FLOW.danger },
  btnText: { fontSize: 14, fontWeight: "700" },
  btnTextDark: { color: EMERALD_FLOW.onPrimary },
  btnTextLight: { color: EMERALD_FLOW.textPrimary },
  pressed: { transform: [{ scale: 0.96 }] },
  emptyWrap: { paddingVertical: 48, alignItems: "center", gap: 10 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: EMERALD_FLOW.textPrimary,
    fontSize: 17,
    fontWeight: "500",
  },
  emptySub: { color: EMERALD_FLOW.textSecondary, fontSize: 14 },
});
