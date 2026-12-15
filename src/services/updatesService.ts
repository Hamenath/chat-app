import { supabase } from "../lib/supabase";

export interface LiveStatusRecord {
  id: string;
  user_id: string;
  media_url: string | null;
  caption: string | null;
  bg_color: string | null;
  viewers: string[];
  expires_at: string;
  created_at: string;
  profile?: {
    full_name: string;
    username: string;
    avatar_url: string | null;
  };
}

export interface LiveChannelRecord {
  id: string;
  title: string;
  description: string | null;
  avatar_url: string | null;
  follower_count: number;
  is_verified: boolean;
}

export async function fetchActiveStatuses(): Promise<LiveStatusRecord[]> {
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from("statuses")
    .select(
      "id, user_id, media_url, caption, bg_color, viewers, expires_at, created_at, profiles(full_name, username, avatar_url)"
    )
    .gt("expires_at", nowIso)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return (data as unknown as Array<Record<string, unknown>>).map((row) => ({
    id: row.id as string,
    user_id: row.user_id as string,
    media_url: (row.media_url as string | null) ?? null,
    caption: (row.caption as string | null) ?? null,
    bg_color: (row.bg_color as string | null) ?? null,
    viewers: (row.viewers as string[]) ?? [],
    expires_at: row.expires_at as string,
    created_at: row.created_at as string,
    profile: row.profiles as LiveStatusRecord["profile"],
  }));
}

export async function createStatus(params: {
  userId: string;
  mediaUrl?: string | null;
  caption?: string | null;
  bgColor?: string | null;
}): Promise<boolean> {
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  const { error } = await supabase.from("statuses").insert({
    user_id: params.userId,
    media_url: params.mediaUrl ?? null,
    caption: params.caption ?? null,
    bg_color: params.bgColor ?? "#087F5B",
    viewers: [],
    expires_at: expiresAt,
  });
  return !error;
}

export async function markStatusViewed(
  statusId: string,
  viewerId: string
): Promise<void> {
  const { data } = await supabase
    .from("statuses")
    .select("viewers")
    .eq("id", statusId)
    .maybeSingle<{ viewers: string[] | null }>();

  const existing = data?.viewers ?? [];
  if (existing.includes(viewerId)) return;

  await supabase
    .from("statuses")
    .update({ viewers: [...existing, viewerId] })
    .eq("id", statusId);
}

export async function deleteStatus(statusId: string): Promise<void> {
  await supabase.from("statuses").delete().eq("id", statusId);
}

export async function fetchChannels(): Promise<LiveChannelRecord[]> {
  const { data, error } = await supabase
    .from("channels")
    .select("id, title, description, avatar_url, follower_count, is_verified")
    .order("follower_count", { ascending: false });

  if (error || !data) return [];
  return data as LiveChannelRecord[];
}

export async function toggleFollowChannel(
  channelId: string,
  currentlyFollowing: boolean
): Promise<void> {
  const { data } = await supabase
    .from("channels")
    .select("follower_count")
    .eq("id", channelId)
    .maybeSingle<{ follower_count: number }>();

  const current = data?.follower_count ?? 0;
  const next = currentlyFollowing ? Math.max(0, current - 1) : current + 1;
  await supabase
    .from("channels")
    .update({ follower_count: next })
    .eq("id", channelId);
}
