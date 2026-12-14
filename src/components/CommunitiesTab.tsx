import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppState } from "../context/AppStateContext";
import { GlassSurface } from "./GlassSurface";

interface CommunitiesTabProps {
  onOpenChat: (chatId: string) => void;
}

export function CommunitiesTab({ onOpenChat }: CommunitiesTabProps) {
  const insets = useSafeAreaInsets();
  const {
    communities,
    glassEnabled,
    toggleCommunityExpand,
    rsvpCommunityEvent,
  } = useAppState();

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        paddingTop: insets.top + 18,
        paddingHorizontal: 16,
        paddingBottom: Math.max(insets.bottom, 16) + 96,
        gap: 14,
      }}
    >
      <Text style={styles.displayTitle}>Communities</Text>

      {communities.map((com) => (
        <GlassSurface
          key={com.id}
          glassEnabled={glassEnabled}
          style={styles.communityCard}
        >
          <Pressable
            onPress={() => toggleCommunityExpand(com.id)}
            style={styles.communityHeader}
          >
            <View style={styles.iconBox}>
              <MaterialIcons name="groups" size={26} color="#FDE047" />
            </View>
            <View style={styles.headerBody}>
              <Text style={styles.communityName}>{com.name}</Text>
              <Text style={styles.communitySub}>
                {com.memberCount} members · {com.description}
              </Text>
            </View>
            <MaterialIcons
              name={com.expanded ? "expand-less" : "expand-more"}
              size={24}
              color="#A3A3A3"
            />
          </Pressable>

          {com.expanded && (
            <View style={styles.subList}>
              {com.groups.map((grp) => (
                <Pressable
                  key={grp.id}
                  onPress={() => onOpenChat(grp.chatId)}
                  style={styles.groupRow}
                >
                  <MaterialIcons
                    name={grp.isAnnouncement ? "campaign" : "tag"}
                    size={20}
                    color={grp.isAnnouncement ? "#FDE047" : "#A3A3A3"}
                  />
                  <Text style={styles.groupName}>{grp.name}</Text>
                  {grp.unread > 0 && (
                    <View style={styles.unreadPill}>
                      <Text style={styles.unreadText}>{grp.unread}</Text>
                    </View>
                  )}
                </Pressable>
              ))}

              {/* Event Scheduler Card */}
              <View style={styles.eventBox}>
                <View style={styles.eventTop}>
                  <MaterialIcons name="event" size={18} color="#FDE047" />
                  <Text style={styles.eventTitle}>
                    {com.upcomingEvent.title}
                  </Text>
                </View>
                <Text style={styles.eventMeta}>
                  {com.upcomingEvent.dateText} · {com.upcomingEvent.location}
                </Text>
                <View style={styles.rsvpRow}>
                  <Pressable
                    onPress={() => rsvpCommunityEvent(com.id, "going")}
                    style={[
                      styles.rsvpBtn,
                      com.upcomingEvent.rsvp === "going" &&
                        styles.rsvpBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.rsvpText,
                        com.upcomingEvent.rsvp === "going" &&
                          styles.rsvpTextActive,
                      ]}
                    >
                      Going ({com.upcomingEvent.goingCount})
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => rsvpCommunityEvent(com.id, "maybe")}
                    style={[
                      styles.rsvpBtn,
                      com.upcomingEvent.rsvp === "maybe" &&
                        styles.rsvpBtnActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.rsvpText,
                        com.upcomingEvent.rsvp === "maybe" &&
                          styles.rsvpTextActive,
                      ]}
                    >
                      Maybe
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          )}
        </GlassSurface>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  displayTitle: {
    color: "#F5F5F5",
    fontSize: 42,
    lineHeight: 46,
    fontWeight: "200",
  },
  communityCard: { borderRadius: 24, padding: 16, gap: 14 },
  communityHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(253, 224, 71, 0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerBody: { flex: 1 },
  communityName: { color: "#F5F5F5", fontSize: 17, fontWeight: "600" },
  communitySub: { color: "#A3A3A3", fontSize: 12.5, marginTop: 2 },
  subList: { gap: 8, paddingTop: 4 },
  groupRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  groupName: { color: "#F5F5F5", fontSize: 15, flex: 1 },
  unreadPill: {
    minWidth: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: "#FDE047",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  unreadText: { color: "#0A0A0A", fontSize: 11, fontWeight: "700" },
  eventBox: {
    marginTop: 4,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.06)",
    gap: 6,
  },
  eventTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  eventTitle: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  eventMeta: { color: "#A3A3A3", fontSize: 12.5 },
  rsvpRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  rsvpBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  rsvpBtnActive: { backgroundColor: "#FDE047" },
  rsvpText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  rsvpTextActive: { color: "#0A0A0A" },
});
