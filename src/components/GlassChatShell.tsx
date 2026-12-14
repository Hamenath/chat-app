import React, { useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import Animated, { FadeIn, FadeInDown, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ChatItem,
  FilterKey,
  HERO_PORTRAIT_URL,
  INITIAL_CALLS,
  INITIAL_CHATS,
  NavTab,
} from "../data/chats";
import { GlassSurface } from "./GlassSurface";
import { FloatingNav } from "./FloatingNav";
import { ChatThreadSheet } from "./ChatThreadSheet";
import { NewChatSheet } from "./NewChatSheet";
import { ActiveCallOverlay, ActiveCallTarget } from "./ActiveCallOverlay";

export function GlassChatShell() {
  const insets = useSafeAreaInsets();

  const [chats, setChats] = useState<ChatItem[]>(INITIAL_CHATS);
  const [calls] = useState(INITIAL_CALLS);
  const [activeTab, setActiveTab] = useState<NavTab>("chats");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [glassEnabled, setGlassEnabled] = useState(true);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [coverUri, setCoverUri] = useState(HERO_PORTRAIT_URL);
  const [activeCall, setActiveCall] = useState<ActiveCallTarget | null>(null);

  const pickCoverImage = async () => {
    setMenuOpen(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.9,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setCoverUri(result.assets[0].uri);
    }
  };

  const handleMarkAllRead = () => {
    setChats((prev) => prev.map((c) => ({ ...c, unreadCount: 0 })));
    setMenuOpen(false);
  };

  const totalUnread = useMemo(
    () => chats.reduce((acc, c) => acc + c.unreadCount, 0),
    [chats]
  );

  const firstUnreadChat = useMemo(
    () => chats.find((c) => c.unreadCount > 0),
    [chats]
  );

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chats.filter((chat) => {
      if (activeFilter === "unread" && chat.unreadCount === 0) return false;
      if (activeFilter === "favorites" && !chat.isFavorite) return false;
      if (activeFilter === "groups" && !chat.isGroup) return false;
      if (q && !chat.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [chats, activeFilter, searchQuery]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) ?? null,
    [chats, selectedChatId]
  );

  const handleOpenChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
    setSelectedChatId(chatId);
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              preview: text,
              time: now,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: "me",
                  text,
                  time: now,
                },
              ],
            }
          : c
      )
    );
  };

  const missedCallsCount = calls.filter((c) => c.missed).length;
  const bottomSpacer = Math.max(insets.bottom, 16) + 92;

  const renderChatsHeader = () => (
    <View>
      {/* Full-Bleed Hero Portrait */}
      <View style={styles.heroBackdrop} pointerEvents="none">
        <Image
          source={{ uri: coverUri }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(18,18,18,0.82)", "#121212"]}
          locations={[0, 0.55, 0.92]}
          style={styles.heroScrim}
        />
      </View>

      {/* Top Floating Buttons + Title */}
      <View style={[styles.heroContent, { paddingTop: insets.top + 14 }]}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setMenuOpen((v) => !v)}
            accessibilityLabel="More options"
          >
            <GlassSurface glassEnabled={glassEnabled} style={styles.topCircle}>
              <MaterialIcons name="more-horiz" size={22} color="#F5F5F5" />
            </GlassSurface>
          </Pressable>

          <View style={styles.topBarRight}>
            <Pressable
              onPress={pickCoverImage}
              accessibilityLabel="Change cover photo from gallery"
            >
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.topCircle}
              >
                <MaterialIcons name="photo-camera" size={21} color="#F5F5F5" />
              </GlassSurface>
            </Pressable>

            <Pressable
              onPress={() => setNewChatOpen(true)}
              accessibilityLabel="New chat"
              style={styles.topWhiteCircle}
            >
              <MaterialIcons name="add" size={24} color="#0A0A0A" />
            </Pressable>
          </View>
        </View>

        <View style={styles.titleBlock}>
          <Text style={styles.displayTitle}>Chats</Text>
          <Text style={styles.subtitle}>
            {totalUnread > 0 && firstUnreadChat
              ? `${totalUnread} unread from ${firstUnreadChat.name}`
              : "All caught up"}
          </Text>
        </View>
      </View>

      {/* Search Bar & Filter Pills */}
      <View style={styles.controlsBlock}>
        <GlassSurface glassEnabled={glassEnabled} style={styles.searchBar}>
          <MaterialIcons name="search" size={22} color="#D4D4D4" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Ask Meta AI or Search"
            placeholderTextColor="rgba(245, 245, 245, 0.72)"
            style={styles.searchInput}
          />
        </GlassSurface>

        <View style={styles.filtersRow}>
          {(
            [
              { key: "all", label: "All" },
              { key: "unread", label: "Unread", count: totalUnread },
              { key: "favorites", label: "Favorites" },
              { key: "groups", label: "Groups" },
            ] as const
          ).map((pill) => {
            const active = activeFilter === pill.key;
            return (
              <Pressable
                key={pill.key}
                onPress={() => setActiveFilter(pill.key)}
              >
                {active ? (
                  <View style={styles.filterPillActive}>
                    <Text style={styles.filterTextActive}>{pill.label}</Text>
                    {"count" in pill && pill.count > 0 && (
                      <Text style={styles.filterCountActive}>{pill.count}</Text>
                    )}
                  </View>
                ) : (
                  <GlassSurface
                    glassEnabled={glassEnabled}
                    style={styles.filterPill}
                  >
                    <Text style={styles.filterText}>{pill.label}</Text>
                    {"count" in pill && pill.count > 0 && (
                      <Text style={styles.filterCount}>{pill.count}</Text>
                    )}
                  </GlassSurface>
                )}
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => setNewChatOpen(true)}
            accessibilityLabel="New chat or filter"
          >
            <GlassSurface
              glassEnabled={glassEnabled}
              style={styles.filterAddBtn}
            >
              <MaterialIcons name="add" size={20} color="#F5F5F5" />
            </GlassSurface>
          </Pressable>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      {activeTab === "chats" && (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderChatsHeader}
          contentContainerStyle={{ paddingBottom: bottomSpacer }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.emptyIcon}
              >
                <MaterialIcons name="search" size={28} color="#A3A3A3" />
              </GlassSurface>
              <Text style={styles.emptyTitle}>No chats found</Text>
              <Text style={styles.emptySub}>
                Try a different name or filter.
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const isUnread = item.unreadCount > 0;
            const rowInner = (
              <View style={styles.chatRowInner}>
                <Image
                  source={{ uri: item.avatar }}
                  style={styles.chatAvatar}
                />
                <View style={styles.chatBody}>
                  <Text style={styles.chatName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text
                    style={[
                      styles.chatPreview,
                      isUnread && styles.chatPreviewUnread,
                    ]}
                    numberOfLines={1}
                  >
                    {item.preview}
                  </Text>
                </View>

                {isUnread ? (
                  <View style={styles.chatMetaUnread}>
                    <Text style={styles.chatTimeUnread}>{item.time}</Text>
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadBadgeText}>
                        {item.unreadCount}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View style={styles.chatMeta}>
                    <Text style={styles.chatTime}>{item.time}</Text>
                  </View>
                )}
              </View>
            );

            return (
              <Animated.View
                entering={FadeInDown.delay(index * 45).duration(260)}
                style={styles.chatRowOuter}
              >
                <Pressable onPress={() => handleOpenChat(item.id)}>
                  {isUnread ? (
                    <GlassSurface
                      glassEnabled={glassEnabled}
                      style={styles.chatRowGlass}
                    >
                      {rowInner}
                    </GlassSurface>
                  ) : (
                    <View style={styles.chatRowPlain}>{rowInner}</View>
                  )}
                </Pressable>
              </Animated.View>
            );
          }}
        />
      )}

      {activeTab !== "chats" && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: insets.top + 20,
            paddingHorizontal: 16,
            paddingBottom: bottomSpacer,
            gap: 16,
          }}
        >
          {activeTab === "calls" && (
            <>
              <Text style={styles.displayTitle}>Calls</Text>
              <Text style={styles.sectionLabel}>RECENT</Text>
              {calls.map((call) => (
                <GlassSurface
                  key={call.id}
                  glassEnabled={glassEnabled}
                  style={styles.callCard}
                >
                  <Image
                    source={{ uri: call.avatar }}
                    style={styles.callAvatar}
                  />
                  <View style={styles.chatBody}>
                    <Text
                      style={[
                        styles.callName,
                        call.missed && styles.callNameMissed,
                      ]}
                      numberOfLines={1}
                    >
                      {call.name}
                    </Text>
                    <View style={styles.callMetaRow}>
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
                      <Text style={styles.callMetaText}>
                        {call.missed ? "Missed" : call.direction} {call.type} ·{" "}
                        {call.time}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() =>
                      setActiveCall({
                        name: call.name,
                        avatar: call.avatar,
                        type: call.type,
                      })
                    }
                    accessibilityLabel={`Call ${call.name}`}
                  >
                    <GlassSurface
                      glassEnabled={glassEnabled}
                      style={styles.callActionBtn}
                    >
                      <MaterialIcons
                        name={call.type === "video" ? "videocam" : "call"}
                        size={20}
                        color="#00D26A"
                      />
                    </GlassSurface>
                  </Pressable>
                </GlassSurface>
              ))}
            </>
          )}

          {activeTab === "communities" && (
            <>
              <Text style={styles.displayTitle}>Groups</Text>
              {chats
                .filter((c) => c.isGroup)
                .map((group) => (
                  <Pressable
                    key={group.id}
                    onPress={() => handleOpenChat(group.id)}
                  >
                    <GlassSurface
                      glassEnabled={glassEnabled}
                      style={styles.groupCard}
                    >
                      <Image
                        source={{ uri: group.avatar }}
                        style={styles.chatAvatar}
                      />
                      <View style={styles.chatBody}>
                        <Text style={styles.chatName} numberOfLines={1}>
                          {group.name}
                        </Text>
                        <Text style={styles.chatPreview} numberOfLines={1}>
                          {group.preview}
                        </Text>
                      </View>
                      <MaterialIcons
                        name="chevron-right"
                        size={22}
                        color="#A3A3A3"
                      />
                    </GlassSurface>
                  </Pressable>
                ))}
            </>
          )}

          {activeTab === "settings" && (
            <>
              <Text style={styles.displayTitle}>Settings</Text>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.settingCard}
              >
                <View style={styles.chatBody}>
                  <Text style={styles.settingTitle}>Glass blur effect</Text>
                  <Text style={styles.settingSub}>
                    Liquid refraction & frosted backdrop
                  </Text>
                </View>
                <Switch
                  value={glassEnabled}
                  onValueChange={setGlassEnabled}
                  trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D26A" }}
                  thumbColor="#FFFFFF"
                />
              </GlassSurface>

              <Text style={styles.sectionLabel}>ACCOUNT</Text>
              <Pressable onPress={() => setChats([])}>
                <GlassSurface
                  glassEnabled={glassEnabled}
                  style={styles.dangerCard}
                >
                  <Text style={styles.dangerText}>Clear all chats</Text>
                </GlassSurface>
              </Pressable>
            </>
          )}

          {activeTab === "profile" && (
            <View style={styles.profileWrap}>
              <Image
                source={{ uri: HERO_PORTRAIT_URL }}
                style={styles.profileAvatar}
              />
              <Text style={styles.profileName}>Elena Vance</Text>
              <Text style={styles.profileStatus}>
                Available · Liquid Glass Edition
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <FloatingNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        missedCallsCount={missedCallsCount}
        glassEnabled={glassEnabled}
      />

      <ChatThreadSheet
        chat={selectedChat}
        onClose={() => setSelectedChatId(null)}
        onSendMessage={handleSendMessage}
        onStartCall={(type) => {
          if (!selectedChat) return;
          setActiveCall({
            name: selectedChat.name,
            avatar: selectedChat.avatar,
            type,
          });
        }}
        glassEnabled={glassEnabled}
      />

      <NewChatSheet
        open={newChatOpen}
        chats={chats}
        onClose={() => setNewChatOpen(false)}
        onSelectChat={handleOpenChat}
        glassEnabled={glassEnabled}
      />

      <ActiveCallOverlay
        call={activeCall}
        onEndCall={() => setActiveCall(null)}
        glassEnabled={glassEnabled}
      />

      {menuOpen && (
        <Animated.View
          entering={FadeIn.duration(150)}
          exiting={FadeOut.duration(120)}
          style={styles.menuBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuOpen(false)}
          />
          <GlassSurface
            glassEnabled={glassEnabled}
            intensity={55}
            style={[styles.menuCard, { top: insets.top + 68 }]}
          >
            <Pressable onPress={pickCoverImage} style={styles.menuItem}>
              <MaterialIcons name="photo-library" size={20} color="#00D26A" />
              <Text style={styles.menuItemText}>Change cover photo</Text>
            </Pressable>
            <Pressable onPress={handleMarkAllRead} style={styles.menuItem}>
              <MaterialIcons name="done-all" size={20} color="#F5F5F5" />
              <Text style={styles.menuItemText}>Mark all as read</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setCoverUri(HERO_PORTRAIT_URL);
                setMenuOpen(false);
              }}
              style={styles.menuItem}
            >
              <MaterialIcons name="refresh" size={20} color="#F5F5F5" />
              <Text style={styles.menuItemText}>Reset cover photo</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                setActiveTab("settings");
              }}
              style={styles.menuItem}
            >
              <MaterialIcons name="settings" size={20} color="#F5F5F5" />
              <Text style={styles.menuItemText}>Settings</Text>
            </Pressable>
          </GlassSurface>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#121212",
  },
  heroBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 410,
    backgroundColor: "#262626",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  heroScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 240,
  },
  heroContent: {
    height: 280,
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  topCircle: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  topWhiteCircle: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: {
    paddingBottom: 12,
  },
  displayTitle: {
    color: "#F5F5F5",
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -0.5,
    fontWeight: "200",
  },
  subtitle: {
    color: "#E5E5E5",
    fontSize: 18,
    lineHeight: 24,
    marginTop: 4,
  },
  controlsBlock: {
    paddingHorizontal: 12,
    gap: 12,
    marginBottom: 8,
  },
  searchBar: {
    height: 52,
    borderRadius: 9999,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#F5F5F5",
    fontSize: 16,
    paddingVertical: 0,
  },
  filtersRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  filterPillActive: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterTextActive: {
    color: "#0A0A0A",
    fontSize: 14,
    fontWeight: "600",
  },
  filterCountActive: {
    color: "#0A0A0A",
    fontSize: 14,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  filterPill: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterText: {
    color: "#F5F5F5",
    fontSize: 14,
    fontWeight: "400",
  },
  filterCount: {
    color: "#00D26A",
    fontSize: 14,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  filterAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  chatRowOuter: {
    paddingHorizontal: 12,
    marginBottom: 6,
  },
  chatRowGlass: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    justifyContent: "center",
  },
  chatRowPlain: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 74,
    justifyContent: "center",
  },
  chatRowInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  chatAvatar: {
    width: 52,
    height: 52,
    borderRadius: 9999,
  },
  chatBody: {
    flex: 1,
    minWidth: 0,
  },
  chatName: {
    color: "#F5F5F5",
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "500",
  },
  chatPreview: {
    color: "#D4D4D4",
    fontSize: 14.5,
    lineHeight: 20,
    marginTop: 3,
  },
  chatPreviewUnread: {
    color: "rgba(245, 245, 245, 0.92)",
  },
  chatMetaUnread: {
    alignItems: "flex-end",
    gap: 4,
  },
  chatTimeUnread: {
    color: "#00D26A",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  unreadBadge: {
    width: 20,
    height: 20,
    borderRadius: 9999,
    backgroundColor: "#00D26A",
    alignItems: "center",
    justifyContent: "center",
  },
  unreadBadgeText: {
    color: "#0A0A0A",
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  chatMeta: {
    alignSelf: "flex-start",
    paddingTop: 4,
  },
  chatTime: {
    color: "#A3A3A3",
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 10,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    color: "#F5F5F5",
    fontSize: 17,
    fontWeight: "500",
  },
  emptySub: {
    color: "#A3A3A3",
    fontSize: 15,
  },
  sectionLabel: {
    color: "#A3A3A3",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  callCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  callAvatar: {
    width: 48,
    height: 48,
    borderRadius: 9999,
  },
  callName: {
    color: "#F5F5F5",
    fontSize: 16,
    fontWeight: "500",
  },
  callNameMissed: {
    color: "#FF4D5E",
  },
  callMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  callMetaText: {
    color: "#A3A3A3",
    fontSize: 13,
  },
  callActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  groupCard: {
    borderRadius: 24,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settingCard: {
    borderRadius: 24,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  settingTitle: {
    color: "#F5F5F5",
    fontSize: 16,
    fontWeight: "500",
  },
  settingSub: {
    color: "#A3A3A3",
    fontSize: 13,
    marginTop: 2,
  },
  dangerCard: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  dangerText: {
    color: "#FF4D5E",
    fontSize: 15,
    fontWeight: "500",
  },
  profileWrap: {
    paddingTop: 24,
    alignItems: "center",
    gap: 12,
  },
  profileAvatar: {
    width: 120,
    height: 120,
    borderRadius: 9999,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  profileName: {
    color: "#F5F5F5",
    fontSize: 28,
    fontWeight: "300",
  },
  profileStatus: {
    color: "#00D26A",
    fontSize: 14,
  },
  menuBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 50,
  },
  menuCard: {
    position: "absolute",
    left: 16,
    width: 224,
    borderRadius: 20,
    backgroundColor: "rgba(20, 26, 32, 0.92)",
    paddingVertical: 6,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemText: {
    color: "#F5F5F5",
    fontSize: 15,
    fontWeight: "500",
  },
});
