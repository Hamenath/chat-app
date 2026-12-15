import React, { useEffect, useMemo, useState } from "react";
import {
  AppState,
  BackHandler,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Notifications from "expo-notifications";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FilterKey, NavTab } from "../data/chats";
import { useAppState } from "../context/AppStateContext";
import { setActiveNotificationConversation } from "../services/notificationService";
import { hasSecretCode, verifySecretCode } from "../services/vaultService";
import { OfflineBanner } from "./OfflineBanner";
import { VaultSetupModal } from "./VaultSetupModal";
import { GlassSurface } from "./GlassSurface";
import { FloatingNav } from "./FloatingNav";
import { SwipeableChatRow } from "./SwipeableChatRow";
import { ChatThreadSheet } from "./ChatThreadSheet";
import { NewChatSheet } from "./NewChatSheet";
import { ActiveCallOverlay } from "./ActiveCallOverlay";
import { UpdatesTab } from "./UpdatesTab";
import { CommunitiesTab } from "./CommunitiesTab";
import { SettingsModal } from "./SettingsModal";
import { ChatInfoSheet } from "./ChatInfoSheet";
import { CallsTab } from "./CallsTab";
import { ProfileModal } from "./ProfileModal";
import { CameraModal } from "./CameraModal";

export function GlassChatShell() {
  const insets = useSafeAreaInsets();
  const {
    chats,
    calls,
    statuses,
    glassEnabled,
    secretCode,
    coverUri,
    setCoverUri,
    openChat,
    toggleChatPin,
    toggleChatUnread,
    toggleChatArchive,
    toggleChatMute,
    toggleChatLock,
    markAllRead,
    deleteChat,
    setDisappearingTimer,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<NavTab>("chats");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [peekChatId, setPeekChatId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };
  const [profileChatId, setProfileChatId] = useState<string | null>(null);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pendingLockChatId, setPendingLockChatId] = useState<string | null>(null);
  const [vaultUnlocked, setVaultUnlocked] = useState(false);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setVaultUnlocked(false);
      return;
    }
    let cancelled = false;
    void verifySecretCode(trimmed).then((ok) => {
      if (!cancelled) {
        setVaultUnlocked(ok || trimmed === secretCode);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [searchQuery, secretCode]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "background" || state === "inactive") {
        setVaultUnlocked(false);
        setSearchQuery("");
      }
    });
    return () => sub.remove();
  }, []);

  const isSecretUnlocked = vaultUnlocked;

  const totalUnread = useMemo(
    () =>
      chats
        .filter((c) => !c.isLocked && !c.isArchived)
        .reduce((acc, c) => acc + c.unreadCount, 0),
    [chats]
  );

  useEffect(() => {
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      const convId = (
        response?.notification.request.content.data as
          | { conversationId?: string }
          | undefined
      )?.conversationId;
      if (convId) {
        openChat(convId);
        setActiveNotificationConversation(convId);
      }
    });

    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const convId = (
          response.notification.request.content.data as
            | { conversationId?: string }
            | undefined
        )?.conversationId;
        if (convId) {
          openChat(convId);
          setActiveNotificationConversation(convId);
        }
      }
    );

    return () => sub.remove();
  }, [openChat]);

  const firstUnreadChat = useMemo(
    () => chats.find((c) => !c.isLocked && !c.isArchived && c.unreadCount > 0),
    [chats]
  );

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = chats.filter((chat) => {
      if (chat.isArchived) return false;
      if (isSecretUnlocked) return Boolean(chat.isLocked);
      if (chat.isLocked) return false;
      if (activeFilter === "unread" && chat.unreadCount === 0) return false;
      if (activeFilter === "favorites" && !chat.isFavorite) return false;
      if (activeFilter === "groups" && !chat.isGroup) return false;
      if (
        q &&
        !chat.name.toLowerCase().includes(q) &&
        !(chat.username?.toLowerCase().includes(q) ?? false)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
  }, [chats, activeFilter, searchQuery, isSecretUnlocked]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) ?? null,
    [chats, selectedChatId]
  );

  const peekChat = useMemo(
    () => chats.find((c) => c.id === peekChatId) ?? null,
    [chats, peekChatId]
  );

  const profileChat = useMemo(
    () => chats.find((c) => c.id === profileChatId) ?? null,
    [chats, profileChatId]
  );

  const handleSelectChat = (chatId: string) => {
    openChat(chatId);
    setSelectedChatId(chatId);
  };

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

  const missedCallsCount = calls.filter((c) => c.missed).length;
  const unviewedUpdatesCount = statuses.filter((s) => !s.viewed).length;
  const bottomSpacer = Math.max(insets.bottom, 16) + 92;

  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (cameraOpen) {
        setCameraOpen(false);
        return true;
      }
      if (profileOpen) {
        setProfileOpen(false);
        return true;
      }
      if (settingsOpen) {
        setSettingsOpen(false);
        return true;
      }
      if (newChatOpen) {
        setNewChatOpen(false);
        return true;
      }
      if (selectedChatId) {
        setSelectedChatId(null);
        return true;
      }
      if (peekChatId) {
        setPeekChatId(null);
        return true;
      }
      if (profileChatId) {
        setProfileChatId(null);
        return true;
      }
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      if (activeTab !== "chats") {
        setActiveTab("chats");
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [
    cameraOpen,
    profileOpen,
    settingsOpen,
    newChatOpen,
    selectedChatId,
    peekChatId,
    profileChatId,
    menuOpen,
    activeTab,
  ]);

  const chatsHeader = (
    <View>
      <View style={styles.heroBackdrop} pointerEvents="none">
        <Image
          source={
            coverUri ? { uri: coverUri } : require("../../assets/icon.png")
          }
          style={styles.heroImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(18,18,18,0.82)", "#121212"]}
          locations={[0, 0.55, 0.92]}
          style={styles.heroScrim}
        />
      </View>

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
              style={styles.topGoldCircle}
            >
              <MaterialIcons name="add" size={24} color="#090909" />
            </Pressable>
          </View>
        </View>

        <View style={styles.titleBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.displayTitle}>
              {isSecretUnlocked ? "Locked Chats" : "Chats"}
            </Text>
            <View style={styles.goldDot} />
          </View>
          <Text style={styles.subtitle}>
            {isSecretUnlocked ? (
              "Unlocked via Secret Code"
            ) : totalUnread > 0 && firstUnreadChat ? (
              `${totalUnread} unread from ${firstUnreadChat.name}`
            ) : (
              <>
                All caught up · Enter{" "}
                <Text style={styles.secretHighlight}>Secret Code</Text> for Locked
              </>
            )}
          </Text>
        </View>
      </View>

      <View style={styles.controlsBlock}>
        <GlassSurface glassEnabled={glassEnabled} style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color="#00D68F" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search or enter Secret Code"
            placeholderTextColor="#A5A5A5"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <Pressable onPress={() => setSearchQuery("")}>
              <MaterialIcons name="close" size={18} color="#A5A5A5" />
            </Pressable>
          ) : (
            <MaterialIcons name="lock-outline" size={18} color="#00D68F" />
          )}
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
            accessibilityLabel="New chat"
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
      <OfflineBanner />
      {activeTab === "chats" && (
        <FlatList
          data={filteredChats}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#00D68F"
              colors={["#00D68F"]}
            />
          }
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={5}
          removeClippedSubviews
          ListHeaderComponent={chatsHeader}
          contentContainerStyle={{ paddingBottom: bottomSpacer }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <GlassSurface
                glassEnabled={glassEnabled}
                style={styles.emptyIcon}
              >
                <MaterialIcons name="search" size={28} color="#A3A3A3" />
              </GlassSurface>
              <Text style={styles.emptyTitle}>
                {chats.length === 0 ? "No chats yet" : "No chats found"}
              </Text>
              <Text style={styles.emptySub}>
                {chats.length === 0
                  ? "No chats yet — tap + to start a PING"
                  : "Try a different name, filter, or Secret Code."}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <SwipeableChatRow
              chat={item}
              index={index}
              glassEnabled={glassEnabled}
              onPress={() => handleSelectChat(item.id)}
              onLongPress={() => setPeekChatId(item.id)}
              onTogglePin={() => toggleChatPin(item.id)}
              onToggleUnread={() => toggleChatUnread(item.id)}
              onToggleArchive={() => toggleChatArchive(item.id)}
              onToggleMute={() => toggleChatMute(item.id)}
              onToggleLock={() => {
                if (item.isLocked) {
                  toggleChatLock(item.id);
                  return;
                }
                void hasSecretCode().then((exists) => {
                  if (exists) {
                    toggleChatLock(item.id);
                  } else {
                    setPendingLockChatId(item.id);
                  }
                });
              }}
            />
          )}
        />
      )}

      {activeTab === "updates" && <UpdatesTab />}

      {activeTab === "communities" && (
        <CommunitiesTab onOpenChat={handleSelectChat} />
      )}

      {activeTab === "calls" && (
        <CallsTab onOpenNewCall={() => setNewChatOpen(true)} />
      )}

      <FloatingNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadChatsCount={totalUnread}
        missedCallsCount={missedCallsCount}
        unviewedUpdatesCount={unviewedUpdatesCount}
        glassEnabled={glassEnabled}
      />

      <ChatThreadSheet
        chat={selectedChat}
        onClose={() => setSelectedChatId(null)}
      />

      <NewChatSheet
        open={newChatOpen}
        chats={chats}
        onClose={() => setNewChatOpen(false)}
        onSelectChat={handleSelectChat}
        glassEnabled={glassEnabled}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenProfile={() => {
          setSettingsOpen(false);
          setProfileOpen(true);
        }}
      />

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        onPickAvatar={pickCoverImage}
      />

      <CameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onPickGallery={() => {
          setCameraOpen(false);
          pickCoverImage();
        }}
      />

      <ActiveCallOverlay />

      {peekChat && (
        <Animated.View
          entering={FadeIn.duration(160)}
          exiting={FadeOut.duration(130)}
          style={styles.peekBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setPeekChatId(null)}
          />
          <View style={styles.peekContainer}>
            <GlassSurface
              glassEnabled={glassEnabled}
              intensity={60}
              style={styles.peekCard}
            >
              <View style={styles.peekHeader}>
                <Image
                  source={{ uri: peekChat.avatar }}
                  style={styles.peekAvatar}
                />
                <View style={styles.peekHeaderText}>
                  <Text style={styles.peekName} numberOfLines={1}>
                    {peekChat.name}
                  </Text>
                  <Text style={styles.peekSub} numberOfLines={1}>
                    {peekChat.username ?? peekChat.presenceText ?? "Encrypted"}
                  </Text>
                </View>
              </View>

              <View style={styles.peekMessages}>
                {peekChat.messages.slice(-4).map((m) => {
                  const isMe = m.sender === "me";
                  return (
                    <View
                      key={m.id}
                      style={[
                        styles.peekBubble,
                        isMe ? styles.peekBubbleMe : styles.peekBubbleThem,
                      ]}
                    >
                      <Text style={styles.peekBubbleText} numberOfLines={2}>
                        {m.text}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </GlassSurface>

            <GlassSurface
              glassEnabled={glassEnabled}
              intensity={60}
              style={styles.peekActions}
            >
              <Pressable
                onPress={() => {
                  const id = peekChat.id;
                  setPeekChatId(null);
                  handleSelectChat(id);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons name="chat" size={20} color="#00D68F" />
                <Text style={styles.menuItemText}>Open Chat</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const id = peekChat.id;
                  setPeekChatId(null);
                  setProfileChatId(id);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons name="person" size={20} color="#F5F5F5" />
                <Text style={styles.menuItemText}>See Profile</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const id = peekChat.id;
                  setPeekChatId(null);
                  deleteChat(id);
                }}
                style={styles.menuItem}
              >
                <MaterialIcons name="delete" size={20} color="#FF4D5E" />
                <Text style={[styles.menuItemText, { color: "#FF4D5E" }]}>
                  Delete Chat
                </Text>
              </Pressable>
            </GlassSurface>
          </View>
        </Animated.View>
      )}

      <ChatInfoSheet
        chat={profileChat}
        open={Boolean(profileChat)}
        onClose={() => setProfileChatId(null)}
        glassEnabled={glassEnabled}
        onToggleLock={toggleChatLock}
        onToggleMute={toggleChatMute}
        onSetDisappearing={setDisappearingTimer}
        onDeleteChat={(id) => {
          setProfileChatId(null);
          deleteChat(id);
        }}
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
              <MaterialIcons name="photo-library" size={20} color="#00D68F" />
              <Text style={styles.menuItemText}>Change cover photo</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                markAllRead();
                setMenuOpen(false);
              }}
              style={styles.menuItem}
            >
              <MaterialIcons name="done-all" size={20} color="#F5F5F5" />
              <Text style={styles.menuItemText}>Mark all as read</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setCoverUri(null);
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
                setProfileOpen(true);
              }}
              style={styles.menuItem}
            >
              <MaterialIcons name="person" size={20} color="#00D68F" />
              <Text style={styles.menuItemText}>My Profile</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMenuOpen(false);
                setSettingsOpen(true);
              }}
              style={styles.menuItem}
            >
              <MaterialIcons name="settings" size={20} color="#F5F8F6" />
              <Text style={styles.menuItemText}>Settings & Privacy</Text>
            </Pressable>
          </GlassSurface>
        </Animated.View>
      )}
      <VaultSetupModal
        visible={pendingLockChatId !== null}
        onClose={() => setPendingLockChatId(null)}
        glassEnabled={glassEnabled}
        onComplete={() => {
          if (pendingLockChatId) {
            toggleChatLock(pendingLockChatId);
          }
          setPendingLockChatId(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#080C0A" },
  heroBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 380,
    backgroundColor: "transparent",
  },
  heroImage: { width: "100%", height: "100%", opacity: 0.72 },
  heroScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 240,
  },
  heroContent: {
    height: 300,
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  topCircle: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  topGoldCircle: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: { paddingBottom: 12 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  goldDot: {
    width: 8,
    height: 8,
    borderRadius: 9999,
    backgroundColor: "#00D68F",
    marginTop: 8,
  },
  secretHighlight: { color: "#00D68F", fontWeight: "700" },
  displayTitle: {
    color: "#F5F5F5",
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -0.5,
    fontWeight: "200",
  },
  subtitle: { color: "#A5A5A5", fontSize: 15, lineHeight: 22, marginTop: 4 },
  controlsBlock: { paddingHorizontal: 12, gap: 12, marginBottom: 8 },
  searchBar: {
    height: 52,
    borderRadius: 9999,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, color: "#F5F5F5", fontSize: 15.5, paddingVertical: 0 },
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
    backgroundColor: "#00D68F",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterTextActive: { color: "#0A0A0A", fontSize: 14, fontWeight: "600" },
  filterCountActive: { color: "#0A0A0A", fontSize: 14, fontWeight: "600" },
  filterPill: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 9999,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterText: { color: "#F5F5F5", fontSize: 14 },
  filterCount: { color: "#00D68F", fontSize: 14, fontWeight: "500" },
  filterAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: { paddingVertical: 48, alignItems: "center", gap: 10 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { color: "#F5F5F5", fontSize: 17, fontWeight: "500" },
  emptySub: { color: "#A3A3A3", fontSize: 14 },
  sectionLabel: {
    color: "#A3A3A3",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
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
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  linkBody: { flex: 1, minWidth: 0 },
  linkTitle: { color: "#F5F5F5", fontSize: 16, fontWeight: "600" },
  linkSub: { color: "#A3A3A3", fontSize: 13, marginTop: 2 },
  callCard: {
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  callAvatar: { width: 48, height: 48, borderRadius: 9999 },
  callName: { color: "#F5F5F5", fontSize: 16, fontWeight: "500" },
  callNameMissed: { color: "#FF4D5E" },
  callMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  callMetaText: { color: "#A3A3A3", fontSize: 13 },
  callActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    alignItems: "center",
    justifyContent: "center",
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
    backgroundColor: "rgba(20, 26, 32, 0.94)",
    paddingVertical: 6,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemText: { color: "#F5F5F5", fontSize: 15, fontWeight: "500" },
  peekBackdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 55,
    backgroundColor: "rgba(0,0,0,0.62)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  peekContainer: { gap: 12 },
  peekCard: {
    borderRadius: 24,
    padding: 16,
    backgroundColor: "rgba(20, 26, 32, 0.94)",
    gap: 12,
  },
  peekHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  peekAvatar: { width: 46, height: 46, borderRadius: 9999 },
  peekHeaderText: { flex: 1 },
  peekName: { color: "#F5F5F5", fontSize: 17, fontWeight: "600" },
  peekSub: { color: "#00D68F", fontSize: 12.5, marginTop: 1 },
  peekMessages: { gap: 6 },
  peekBubble: {
    maxWidth: "85%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  peekBubbleThem: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  peekBubbleMe: {
    alignSelf: "flex-end",
    backgroundColor: "rgba(0, 214, 143, 0.28)",
  },
  peekBubbleText: { color: "#F5F5F5", fontSize: 13.5 },
  peekActions: {
    borderRadius: 20,
    backgroundColor: "rgba(20, 26, 32, 0.94)",
    paddingVertical: 4,
  },
});
