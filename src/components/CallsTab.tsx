import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";

type CallFilter = "all" | "missed" | "voice" | "video";

export function CallsTab({ onOpenNewCall }: { onOpenNewCall: () => void }) {
  const insets = useSafeAreaInsets();
  const { calls, glassEnabled, startCall, createCallLink } = useAppState();

  const [filter, setFilter] = useState<CallFilter>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletedIds, setDeletedIds] = useState<Record<string, boolean>>({});
  const [callLinkBanner, setCallLinkBanner] = useState<string | null>(null);

  const filteredCalls = useMemo(() => {
    const q = query.trim().toLowerCase();
    return calls.filter((c) => {
      if (deletedIds[c.id]) return false;
      if (filter === "missed" && !c.missed) return false;
      if (filter === "voice" && c.type !== "voice") return false;
      if (filter === "video" && c.type !== "video") return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [calls, filter, query, deletedIds]);

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom, 16) + 96,
        gap: 14,
      }}
    >
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.displayTitle}>Calls</Text>
        <View style={styles.topActions}>
          <Pressable
            onPress={() => setSearchOpen((v) => !v)}
            accessibilityLabel="Search calls"
          >
            <GlassSurface glassEnabled={glassEnabled} style={styles.circleBtn}>
              <MaterialIcons name="search" size={21} color="#F5F5F5" />
            </GlassSurface>
          </Pressable>
          <Pressable
            onPress={onOpenNewCall}
            accessibilityLabel="New call"
            style={styles.whiteCircleBtn}
          >
            <MaterialIcons name="add" size={24} color="#0A0A0A" />
          </Pressable>
        </View>
      </View>

      {searchOpen && (
        <GlassSurface glassEnabled={glassEnabled} style={styles.searchPill}>
          <MaterialIcons name="search" size={20} color="#A3A3A3" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search call history..."
            placeholderTextColor="#A3A3A3"
            style={styles.searchInput}
          />
        </GlassSurface>
      )}

      {/* Filter Chips */}
      <View style={styles.filterRow}>
        {(["all", "missed", "voice", "video"] as const).map((f) => {
          const active = filter === f;
          const label = f.charAt(0).toUpperCase() + f.slice(1);
          return (
            <Pressable key={f} onPress={() => setFilter(f)}>
              {active ? (
                <View style={styles.filterActive}>
                  <Text style={styles.filterTextActive}>{label}</Text>
                </View>
              ) : (
                <GlassSurface glassEnabled={glassEnabled} style={styles.filterPill}>
                  <Text style={styles.filterText}>{label}</Text>
                </GlassSurface>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Create Call Link */}
      <Pressable onPress={() => setCallLinkBanner(createCallLink())}>
        <GlassSurface glassEnabled={glassEnabled} style={styles.linkCard}>
          <View style={styles.linkIcon}>
            <MaterialIcons name="link" size={22} color="#0A0A0A" />
          </View>
          <View style={styles.flex1}>
            <Text style={styles.linkTitle}>Create Call Link</Text>
            <Text style={styles.linkSub} numberOfLines={1}>
              {callLinkBanner ?? "Share a link for guest voice or video"}
            </Text>
          </View>
        </GlassSurface>
      </Pressable>

      <Text style={styles.sectionLabel}>RECENT</Text>

      {filteredCalls.map((call) => {
        const expanded = expandedId === call.id;
        return (
          <ReanimatedSwipeable
            key={call.id}
            overshootRight={false}
            containerStyle={styles.swipeContainer}
            renderRightActions={() => (
              <View style={styles.swipeActions}>
                <Pressable
                  onPress={() => setDeletedIds((p) => ({ ...p, [call.id]: true }))}
                  style={[styles.swipeBtn, styles.deleteBtn]}
                >
                  <MaterialIcons name="delete" size={18} color="#FFFFFF" />
                  <Text style={styles.swipeText}>Delete</Text>
                </Pressable>
              </View>
            )}
          >
            <Pressable
              onPress={() => setExpandedId(expanded ? null : call.id)}
            >
              <GlassSurface glassEnabled={glassEnabled} style={styles.callCard}>
                <View style={styles.callRow}>
                  <Image source={{ uri: call.avatar }} style={styles.avatar} />
                  <View style={styles.flex1}>
                    <Text
                      style={[
                        styles.callName,
                        call.missed && styles.callNameMissed,
                      ]}
                      numberOfLines={1}
                    >
                      {call.name}
                    </Text>
                    <View style={styles.metaRow}>
                      <MaterialIcons
                        name={
                          call.missed
                            ? "call-missed"
                            : call.direction === "outgoing"
                              ? "call-made"
                              : "call-received"
                        }
                        size={15}
                        color="#A3A3A3"
                      />
                      <Text style={styles.metaText}>
                        {call.missed ? "Missed" : call.direction} {call.type} ·{" "}
                        {call.time}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => startCall(call.name, call.avatar, call.type)}
                    style={styles.callActionBtn}
                  >
                    <MaterialIcons
                      name={call.type === "video" ? "videocam" : "call"}
                      size={20}
                      color="#FDE047"
                    />
                  </Pressable>
                </View>

                {expanded && (
                  <View style={styles.accordion}>
                    <Text style={styles.accordionMeta}>
                      Duration: {call.missed ? "0:00 (Missed)" : "04:18"} · HD Voice
                    </Text>
                    <View style={styles.accordionBtns}>
                      <Pressable
                        onPress={() => startCall(call.name, call.avatar, "voice")}
                        style={styles.quickPill}
                      >
                        <MaterialIcons name="call" size={16} color="#0A0A0A" />
                        <Text style={styles.quickPillText}>Call Back</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => startCall(call.name, call.avatar, "video")}
                        style={styles.quickPillGlass}
                      >
                        <MaterialIcons name="videocam" size={16} color="#F5F5F5" />
                        <Text style={styles.quickPillGlassText}>Video</Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </GlassSurface>
            </Pressable>
          </ReanimatedSwipeable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  displayTitle: {
    color: "#F5F5F5",
    fontSize: 42,
    lineHeight: 46,
    fontWeight: "300",
  },
  topActions: { flexDirection: "row", gap: 8 },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  whiteCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  searchPill: {
    height: 46,
    borderRadius: 9999,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, color: "#F5F5F5", fontSize: 15 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterActive: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 9999,
    backgroundColor: "#FDE047",
    justifyContent: "center",
  },
  filterPill: {
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 9999,
    justifyContent: "center",
  },
  filterTextActive: { color: "#0A0A0A", fontSize: 13.5, fontWeight: "600" },
  filterText: { color: "#F5F5F5", fontSize: 13.5 },
  linkCard: {
    borderRadius: 20,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  linkIcon: {
    width: 44,
    height: 44,
    borderRadius: 9999,
    backgroundColor: "#FDE047",
    alignItems: "center",
    justifyContent: "center",
  },
  flex1: { flex: 1, minWidth: 0 },
  linkTitle: { color: "#F5F5F5", fontSize: 16, fontWeight: "600" },
  linkSub: { color: "#A3A3A3", fontSize: 13, marginTop: 2 },
  sectionLabel: {
    color: "#A3A3A3",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  swipeContainer: { borderRadius: 20, overflow: "hidden" },
  swipeActions: { flexDirection: "row", paddingLeft: 6 },
  swipeBtn: {
    width: 72,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  deleteBtn: { backgroundColor: "#FF4D5E" },
  swipeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "600" },
  callCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#181B20",
    gap: 10,
  },
  callRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 9999 },
  callName: { color: "#F5F5F5", fontSize: 16, fontWeight: "500" },
  callNameMissed: { color: "#FF4D5E" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  metaText: { color: "#A3A3A3", fontSize: 13 },
  callActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  accordion: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: 10,
    gap: 8,
  },
  accordionMeta: { color: "#A3A3A3", fontSize: 12.5 },
  accordionBtns: { flexDirection: "row", gap: 8 },
  quickPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: "#FDE047",
  },
  quickPillText: { color: "#0A0A0A", fontSize: 13, fontWeight: "600" },
  quickPillGlass: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  quickPillGlassText: { color: "#F5F5F5", fontSize: 13, fontWeight: "500" },
});
