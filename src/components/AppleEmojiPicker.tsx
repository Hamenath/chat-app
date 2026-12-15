import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BackHandler,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import {
  AppleEmojiItem,
  EMOJI_CATEGORIES,
  EmojiCategoryId,
  getEmojiBuckets,
  loadRecentAppleEmojis,
  recordRecentAppleEmoji,
  searchAppleEmojis,
} from "../data/appleEmojis";
import { AppleEmojiSprite } from "./AppleEmojiSprite";
import { GlassSurface } from "./GlassSurface";

interface AppleEmojiPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelectEmoji: (emojiChar: string) => void;
  onBackspace?: () => void;
  closeOnSelect?: boolean;
  glassEnabled?: boolean;
}

const NUM_COLUMNS = 8;

export function AppleEmojiPicker({
  visible,
  onClose,
  onSelectEmoji,
  onBackspace,
  closeOnSelect = false,
  glassEnabled = true,
}: AppleEmojiPickerProps) {
  const { width } = useWindowDimensions();
  const [activeCategory, setActiveCategory] =
    useState<EmojiCategoryId>("smileys");
  const [query, setQuery] = useState("");
  const [recentEmojis, setRecentEmojis] = useState<AppleEmojiItem[]>([]);
  const listRef = useRef<FlatList<AppleEmojiItem> | null>(null);

  const buckets = useMemo(() => getEmojiBuckets(), []);
  const rowHeight = Math.floor((width - 24) / NUM_COLUMNS);

  useEffect(() => {
    if (!visible) return;
    void loadRecentAppleEmojis().then((items) => {
      setRecentEmojis(items);
    });
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const displayedEmojis = useMemo(() => {
    if (query.trim().length > 0) {
      return searchAppleEmojis(query);
    }
    if (activeCategory === "recent") {
      return recentEmojis;
    }
    return buckets[activeCategory] ?? [];
  }, [query, activeCategory, recentEmojis, buckets]);

  const handleSelectCategory = useCallback((catId: EmojiCategoryId) => {
    setActiveCategory(catId);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);

  const handlePressEmoji = useCallback(
    (item: AppleEmojiItem) => {
      onSelectEmoji(item.char);
      void recordRecentAppleEmoji(item).then((next) => {
        setRecentEmojis(next);
      });
      if (closeOnSelect) {
        onClose();
      }
    },
    [onSelectEmoji, closeOnSelect, onClose]
  );

  const getItemLayout = useCallback(
    (_data: ArrayLike<AppleEmojiItem> | null | undefined, index: number) => {
      const row = Math.floor(index / NUM_COLUMNS);
      return {
        length: rowHeight,
        offset: row * rowHeight,
        index,
      };
    },
    [rowHeight]
  );

  const renderEmojiItem = useCallback(
    ({ item }: { item: AppleEmojiItem }) => (
      <Pressable
        onPress={() => handlePressEmoji(item)}
        style={({ pressed }) => [
          styles.emojiCell,
          { height: rowHeight },
          pressed && styles.emojiCellPressed,
        ]}
      >
        <AppleEmojiSprite
          unified={item.unified}
          sheetX={item.sheetX}
          sheetY={item.sheetY}
          size={28}
        />
      </Pressable>
    ),
    [handlePressEmoji, rowHeight]
  );

  if (!visible) return null;

  return (
    <GlassSurface
      glassEnabled={glassEnabled}
      intensity={65}
      style={styles.dockedTray}
    >
      {/* Top Search + Backspace Row */}
      <View style={styles.topRow}>
        <View style={styles.searchRow}>
          <MaterialIcons name="search" size={17} color="#00D68F" />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search Apple emojis..."
            placeholderTextColor="#747F78"
            style={styles.searchInput}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <MaterialIcons name="close" size={16} color="#A3AEA7" />
            </Pressable>
          )}
        </View>

        {onBackspace && (
          <Pressable
            onPress={onBackspace}
            accessibilityLabel="Delete last character"
            style={({ pressed }) => [
              styles.backspaceBtn,
              pressed && styles.backspacePressed,
            ]}
          >
            <MaterialIcons name="backspace" size={18} color="#F5F8F6" />
          </Pressable>
        )}
      </View>

      {/* All 10 Category Tabs */}
      {query.trim().length === 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryRow}
          keyboardShouldPersistTaps="handled"
        >
          {EMOJI_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <Pressable
                key={cat.id}
                onPress={() => handleSelectCategory(cat.id)}
                style={[styles.catTab, isActive && styles.catTabActive]}
              >
                <AppleEmojiSprite unified={cat.iconUnified} size={20} />
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {/* Virtualized 60fps Emoji Grid */}
      <FlatList
        ref={listRef}
        data={displayedEmojis}
        keyExtractor={(item) => `${item.category}-${item.unified}`}
        renderItem={renderEmojiItem}
        getItemLayout={getItemLayout}
        numColumns={NUM_COLUMNS}
        initialNumToRender={40}
        maxToRenderPerBatch={32}
        windowSize={5}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.gridContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {activeCategory === "recent" && query.trim().length === 0
              ? "No recently used emojis yet"
              : "No matching emojis"}
          </Text>
        }
      />
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  dockedTray: {
    height: 300,
    width: "100%",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 10,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  searchRow: {
    flex: 1,
    height: 36,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: "#F5F8F6",
    fontSize: 13,
    paddingVertical: 0,
  },
  backspaceBtn: {
    width: 38,
    height: 36,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  backspacePressed: {
    backgroundColor: "rgba(0,214,143,0.22)",
  },
  categoryRow: {
    gap: 6,
    paddingBottom: 8,
  },
  catTab: {
    width: 34,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  catTabActive: {
    backgroundColor: "rgba(0,214,143,0.18)",
    borderWidth: 1,
    borderColor: "#00D68F",
  },
  gridContent: {
    paddingBottom: 12,
  },
  emojiCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  emojiCellPressed: {
    backgroundColor: "rgba(0,214,143,0.22)",
    transform: [{ scale: 0.92 }],
  },
  emptyText: {
    color: "#747F78",
    fontSize: 13,
    textAlign: "center",
    paddingVertical: 28,
  },
});
