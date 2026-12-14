export const GOLDEN_ECLIPSE = {
  // Backgrounds
  bgMain: "#080808",
  bgSecondary: "#101010",
  glassSurface: "rgba(255, 255, 255, 0.055)",
  elevatedSurface: "rgba(255, 255, 255, 0.085)",
  solidFallback: "#141414",

  // Primary Golds
  gold: "#FFC400",
  champagne: "#FFE7A3",
  deepAmber: "#A87900",

  // Typography
  textPrimary: "#F8F7F2",
  textSecondary: "#A6A39A",
  textMuted: "#777777",
  onGold: "#080808",

  // Borders
  glassBorder: "rgba(255, 255, 255, 0.10)",
  goldenBorder: "rgba(255, 196, 0, 0.32)",
  goldenSoft: "rgba(255, 196, 0, 0.14)",

  // Semantic
  danger: "#FF4D5E",

  // Spacing, Radius & Motion
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { sm: 12, md: 16, lg: 20, xl: 24, pill: 9999 },
  motion: { fast: 150, normal: 240, slow: 340 },
} as const;

export type GoldenEclipseTheme = typeof GOLDEN_ECLIPSE;
