import React from "react";
import {
  Image,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
} from "react-native";

const APPLE_EMOJI_BASE =
  "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64";

export const APPLE_EMOJI_MAP: Record<string, string> = {
  "😀": "1f600",
  "😂": "1f602",
  "🥹": "1f979",
  "😍": "1f60d",
  "🥰": "1f970",
  "😘": "1f618",
  "😎": "1f60e",
  "🤩": "1f929",
  "🥳": "1f973",
  "😭": "1f62d",
  "😮": "1f62e",
  "😢": "1f622",
  "🤔": "1f914",
  "🤗": "1f917",
  "🙏": "1f64f",
  "👍": "1f44d",
  "👏": "1f44f",
  "🔥": "1f525",
  "✨": "2728",
  "❤️": "2764-fe0f",
  "🩵": "1fa75",
  "💜": "1f49c",
  "💯": "1f4af",
  "🎉": "1f389",
  "🚀": "1f680",
  "📷": "1f4f7",
  "🍵": "1f375",
  "🐶": "1f436",
  "🐱": "1f431",
  "🌸": "1f338",
  "🌊": "1f30a",
  "🍕": "1f355",
  "☕": "2615",
  "⚽": "26bd",
  "🎵": "1f3b5",
  "💡": "1f4a1",
  "💎": "1f48e",
};

export const APPLE_EMOJI_CATEGORIES: {
  id: string;
  label: string;
  emojis: string[];
}[] = [
  {
    id: "smileys",
    label: "Smileys & People",
    emojis: ["😀", "😂", "🥹", "😍", "🥰", "😘", "😎", "🤩", "🥳", "😭", "😮", "😢", "🤔", "🤗"],
  },
  {
    id: "hearts",
    label: "Hearts & Gestures",
    emojis: ["❤️", "🩵", "💜", "🙏", "👍", "👏", "🔥", "✨", "💯"],
  },
  {
    id: "nature",
    label: "Animals & Nature",
    emojis: ["🐶", "🐱", "🌸", "🌊"],
  },
  {
    id: "food",
    label: "Food & Drink",
    emojis: ["🍕", "☕", "🍵"],
  },
  {
    id: "objects",
    label: "Activities & Objects",
    emojis: ["🎉", "🚀", "⚽", "🎵", "📷", "💡", "💎"],
  },
];

export const APPLE_EMOJI_LIST = Object.entries(APPLE_EMOJI_MAP).map(
  ([char, code]) => ({ char, code })
);

const EMOJI_REGEX = new RegExp(
  `(${Object.keys(APPLE_EMOJI_MAP)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})`,
  "g"
);

interface AppleEmojiTextProps {
  text: string;
  style?: StyleProp<TextStyle>;
  emojiSize?: number;
  numberOfLines?: number;
}

/**
 * Renders text with inline Apple iOS emoji PNG artwork everywhere in the app,
 * ensuring consistent iOS-style emojis on Android and Web.
 */
export function AppleEmojiText({
  text,
  style,
  emojiSize = 18,
  numberOfLines,
}: AppleEmojiTextProps) {
  const parts = text.split(EMOJI_REGEX);

  if (parts.length === 1 && !APPLE_EMOJI_MAP[parts[0]]) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  return (
    <View style={styles.inlineWrap}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const code = APPLE_EMOJI_MAP[part];
        if (code) {
          return (
            <Image
              key={`${code}-${idx}`}
              source={{ uri: `${APPLE_EMOJI_BASE}/${code}.png` }}
              style={{ width: emojiSize, height: emojiSize }}
            />
          );
        }
        return (
          <Text key={idx} style={style} numberOfLines={numberOfLines}>
            {part}
          </Text>
        );
      })}
    </View>
  );
}

export function AppleEmojiIcon({
  emoji,
  size = 22,
}: {
  emoji: string;
  size?: number;
}) {
  const code = APPLE_EMOJI_MAP[emoji];
  if (!code) {
    return <Text style={{ fontSize: size }}>{emoji}</Text>;
  }
  return (
    <Image
      source={{ uri: `${APPLE_EMOJI_BASE}/${code}.png` }}
      style={{ width: size, height: size }}
    />
  );
}

const styles = StyleSheet.create({
  inlineWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 2,
  },
});
