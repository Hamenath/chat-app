import React, { useMemo } from "react";
import { StyleProp, Text, TextStyle, View } from "react-native";
import { AppleEmojiSprite } from "./AppleEmojiSprite";

interface AppleEmojiTextProps {
  children?: string;
  text?: string;
  style?: StyleProp<TextStyle>;
  emojiSize?: number;
  numberOfLines?: number;
}

// Matches extended pictographics, ZWJ sequences, skin tone modifiers, keycaps, and regional flags
const EMOJI_REGEX =
  /((?:\p{Regional_Indicator}{2})|(?:[#*0-9]\uFE0F?\u20E3)|(?:\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\p{Emoji_Modifier})?)*))/gu;

function emojiToUnified(emoji: string): string {
  const codePoints: string[] = [];
  for (const symbol of emoji) {
    const cp = symbol.codePointAt(0);
    if (cp === undefined) continue;
    // Skip variation selector-16 if not needed, or keep standard lowercase hex
    if (cp === 0xfe0f) continue;
    codePoints.push(cp.toString(16));
  }
  return codePoints.join("-");
}

interface Segment {
  type: "text" | "emoji";
  value: string;
}

function splitEmojiSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  EMOJI_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = EMOJI_REGEX.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        value: input.slice(lastIndex, match.index),
      });
    }
    segments.push({ type: "emoji", value: match[0] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: "text", value: input.slice(lastIndex) });
  }

  return segments;
}

export function AppleEmojiIcon({
  emoji,
  size = 20,
}: {
  emoji: string;
  size?: number;
}) {
  const unified = emojiToUnified(emoji);
  return <AppleEmojiSprite unified={unified} size={size} />;
}

export function AppleEmojiText({
  children,
  text: textProp,
  style,
  emojiSize = 18,
  numberOfLines,
}: AppleEmojiTextProps) {
  const raw = textProp ?? children ?? "";
  const text = typeof raw === "string" ? raw : String(raw);
  const segments = useMemo(() => splitEmojiSegments(text), [text]);
  const hasEmoji = segments.some((s) => s.type === "emoji");

  if (!hasEmoji) {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {segments.map((seg, idx) => {
        if (seg.type === "text") {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        const unified = emojiToUnified(seg.value);
        return (
          <View
            key={idx}
            style={{
              width: emojiSize,
              height: emojiSize,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <AppleEmojiSprite unified={unified} size={emojiSize} />
          </View>
        );
      })}
    </Text>
  );
}
