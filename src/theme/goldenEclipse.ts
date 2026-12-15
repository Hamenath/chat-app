export const EMERALD_FLOW = {
  // Backgrounds
  bgMain: "#080C0A",
  bgSecondary: "#101713",
  glassSurface: "rgba(255, 255, 255, 0.055)",
  elevatedSurface: "rgba(255, 255, 255, 0.085)",
  solidFallback: "#101713",

  // Primary Emerald
  gold: "#00D68F",
  primary: "#00D68F",
  brightMint: "#8CF5C5",
  champagne: "#B7F7D8",
  deepAmber: "#087F5B",
  deepEmerald: "#087F5B",

  // Typography
  textPrimary: "#F5F8F6",
  textSecondary: "#A3AEA7",
  textMuted: "#747F78",
  onGold: "#080C0A",
  onPrimary: "#080C0A",

  // Borders
  glassBorder: "rgba(255, 255, 255, 0.10)",
  goldenBorder: "rgba(255, 255, 255, 0.12)",
  emeraldBorder: "rgba(255, 255, 255, 0.12)",
  goldenSoft: "rgba(255, 255, 255, 0.06)",

  // Semantic
  danger: "#FF4D5E",

  // Spacing, Radius & Motion
  spacing: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { sm: 12, md: 16, lg: 20, xl: 24, pill: 9999 },
  motion: { fast: 150, normal: 240, slow: 340 },
} as const;

export const GOLDEN_ECLIPSE = EMERALD_FLOW;
export type GoldenEclipseTheme = typeof EMERALD_FLOW;
