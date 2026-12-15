import React, { memo } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import {
  getEmojiByUnified,
  getSheetDimensions,
  unifiedToNative,
} from "../data/appleEmojis";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const APPLE_SHEET_64 = require("emoji-datasource-apple/img/apple/sheets/64.png") as number;

interface AppleEmojiSpriteProps {
  unified: string;
  size?: number;
  sheetX?: number;
  sheetY?: number;
}

export const AppleEmojiSprite = memo(function AppleEmojiSprite({
  unified,
  size = 28,
  sheetX,
  sheetY,
}: AppleEmojiSpriteProps) {
  let x = sheetX;
  let y = sheetY;

  if (x === undefined || y === undefined) {
    const entry = getEmojiByUnified(unified);
    if (entry) {
      x = entry.sheetX;
      y = entry.sheetY;
    }
  }

  if (x === undefined || y === undefined) {
    return (
      <Text style={{ fontSize: size * 0.85, lineHeight: size }}>
        {unifiedToNative(unified)}
      </Text>
    );
  }

  const { cols, rows } = getSheetDimensions();
  // emoji-datasource-apple 64px sheet has 66px per cell (1px padding around 64px)
  const cellSize = (size * 66) / 64;
  const pad = size / 64;
  const sheetWidth = cols * cellSize;
  const sheetHeight = rows * cellSize;
  const left = -(x * cellSize + pad);
  const top = -(y * cellSize + pad);

  return (
    <View style={[styles.clip, { width: size, height: size }]}>
      <Image
        source={APPLE_SHEET_64}
        style={{
          position: "absolute",
          width: sheetWidth,
          height: sheetHeight,
          left,
          top,
        }}
        resizeMode="stretch"
        fadeDuration={0}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  clip: {
    overflow: "hidden",
  },
});
