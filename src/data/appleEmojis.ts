import AsyncStorage from "@react-native-async-storage/async-storage";
import emojiData from "emoji-datasource-apple";

export type EmojiCategoryId =
  | "recent"
  | "smileys"
  | "people"
  | "animals"
  | "food"
  | "travel"
  | "activities"
  | "objects"
  | "symbols"
  | "flags";

export interface AppleEmojiItem {
  unified: string;
  char: string;
  shortName: string;
  keywords: string[];
  category: EmojiCategoryId;
  sortOrder: number;
  sheetX: number;
  sheetY: number;
}

export interface EmojiCategoryMeta {
  id: EmojiCategoryId;
  label: string;
  iconUnified: string;
}

export const EMOJI_CATEGORIES: EmojiCategoryMeta[] = [
  { id: "recent", label: "Recent", iconUnified: "1f552" },
  { id: "smileys", label: "Smileys & Emotion", iconUnified: "1f600" },
  { id: "people", label: "People & Body", iconUnified: "1f44b" },
  { id: "animals", label: "Animals & Nature", iconUnified: "1f43e" },
  { id: "food", label: "Food & Drink", iconUnified: "1f354" },
  { id: "travel", label: "Travel & Places", iconUnified: "2708-fe0f" },
  { id: "activities", label: "Activities", iconUnified: "26bd" },
  { id: "objects", label: "Objects", iconUnified: "1f4a1" },
  { id: "symbols", label: "Symbols", iconUnified: "2764-fe0f" },
  { id: "flags", label: "Flags", iconUnified: "1f3f3-fe0f" },
];

const CATEGORY_MAP: Record<string, EmojiCategoryId> = {
  "Smileys & Emotion": "smileys",
  "People & Body": "people",
  "Animals & Nature": "animals",
  "Food & Drink": "food",
  "Travel & Places": "travel",
  Activities: "activities",
  Objects: "objects",
  Symbols: "symbols",
  Flags: "flags",
};

const RECENT_STORAGE_KEY = "ping_recent_apple_emojis_v1";
const MAX_RECENT = 32;

export function unifiedToNative(unified: string): string {
  return unified
    .split("-")
    .map((hex) => String.fromCodePoint(parseInt(hex, 16)))
    .join("");
}

export function getAppleEmojiImageUrl(unified: string): string {
  return `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${unified.toLowerCase()}.png`;
}

interface RawEmojiEntry {
  unified: string;
  short_name: string;
  short_names?: string[];
  category: string;
  sort_order: number;
  sheet_x: number;
  sheet_y: number;
  has_img_apple?: boolean;
}

let cachedAllEmojis: AppleEmojiItem[] | null = null;
let cachedBuckets: Record<EmojiCategoryId, AppleEmojiItem[]> | null = null;
let cachedByUnified: Map<string, AppleEmojiItem> | null = null;
let cachedSheetCols = 62;
let cachedSheetRows = 62;

function ensureParsed(): {
  all: AppleEmojiItem[];
  buckets: Record<EmojiCategoryId, AppleEmojiItem[]>;
} {
  if (cachedAllEmojis && cachedBuckets) {
    return { all: cachedAllEmojis, buckets: cachedBuckets };
  }

  const buckets: Record<EmojiCategoryId, AppleEmojiItem[]> = {
    recent: [],
    smileys: [],
    people: [],
    animals: [],
    food: [],
    travel: [],
    activities: [],
    objects: [],
    symbols: [],
    flags: [],
  };

  const all: AppleEmojiItem[] = [];
  const byUnified = new Map<string, AppleEmojiItem>();
  let maxX = 0;
  let maxY = 0;
  const rawList = emojiData as unknown as RawEmojiEntry[];

  for (const entry of rawList) {
    if (entry.has_img_apple === false) continue;
    if (entry.sheet_x > maxX) maxX = entry.sheet_x;
    if (entry.sheet_y > maxY) maxY = entry.sheet_y;
    const cat = CATEGORY_MAP[entry.category];
    if (!cat) continue;
    const unified = entry.unified.toLowerCase();
    const item: AppleEmojiItem = {
      unified,
      char: unifiedToNative(entry.unified),
      shortName: entry.short_name,
      keywords: [
        entry.short_name.replace(/_/g, " "),
        ...(entry.short_names ?? []).map((s) => s.replace(/_/g, " ")),
      ],
      category: cat,
      sortOrder: entry.sort_order,
      sheetX: entry.sheet_x,
      sheetY: entry.sheet_y,
    };
    all.push(item);
    byUnified.set(unified, item);
    byUnified.set(unified.replace(/-fe0f/g, ""), item);
    buckets[cat].push(item);
  }

  for (const key of Object.keys(buckets) as EmojiCategoryId[]) {
    buckets[key].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  cachedAllEmojis = all;
  cachedBuckets = buckets;
  cachedByUnified = byUnified;
  cachedSheetCols = maxX + 1;
  cachedSheetRows = maxY + 1;
  return { all, buckets };
}

export function getSheetDimensions(): { cols: number; rows: number } {
  ensureParsed();
  return { cols: cachedSheetCols, rows: cachedSheetRows };
}

export function getEmojiByUnified(unified: string): AppleEmojiItem | undefined {
  ensureParsed();
  const key = unified.toLowerCase();
  return (
    cachedByUnified?.get(key) ??
    cachedByUnified?.get(key.replace(/-fe0f/g, ""))
  );
}

export function getEmojiBuckets(): Record<EmojiCategoryId, AppleEmojiItem[]> {
  return ensureParsed().buckets;
}

export function searchAppleEmojis(query: string): AppleEmojiItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const { all } = ensureParsed();
  return all.filter(
    (item) =>
      item.shortName.includes(q) ||
      item.keywords.some((kw) => kw.includes(q))
  );
}

export async function loadRecentAppleEmojis(): Promise<AppleEmojiItem[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const unifieds = JSON.parse(raw) as string[];
    const { all } = ensureParsed();
    const byUnified = new Map(all.map((e) => [e.unified, e]));
    return unifieds
      .map((u) => byUnified.get(u.toLowerCase()))
      .filter((e): e is AppleEmojiItem => Boolean(e));
  } catch {
    return [];
  }
}

export async function recordRecentAppleEmoji(
  item: AppleEmojiItem
): Promise<AppleEmojiItem[]> {
  try {
    const current = await loadRecentAppleEmojis();
    const filtered = current.filter((e) => e.unified !== item.unified);
    const next = [item, ...filtered].slice(0, MAX_RECENT);
    await AsyncStorage.setItem(
      RECENT_STORAGE_KEY,
      JSON.stringify(next.map((e) => e.unified))
    );
    return next;
  } catch {
    return [item];
  }
}
