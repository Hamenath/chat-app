import { supabase } from "../lib/supabase";

export interface ProfileStats {
  mediaCount: number;
  starredCount: number;
  groupsCount: number;
}

export async function fetchProfileStats(userId: string): Promise<ProfileStats> {
  const { data: memberRows } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", userId);

  const convIds = (memberRows ?? []).map((r) => r.conversation_id as string);
  if (convIds.length === 0) {
    return { mediaCount: 0, starredCount: 0, groupsCount: 0 };
  }

  const [{ count: mediaCount }, { count: starredCount }, { count: groupsCount }] =
    await Promise.all([
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .in("conversation_id", convIds)
        .in("type", ["image", "video"])
        .eq("is_deleted", false),
      supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .in("conversation_id", convIds)
        .contains("is_starred_by", [userId])
        .eq("is_deleted", false),
      supabase
        .from("conversations")
        .select("id", { count: "exact", head: true })
        .in("id", convIds)
        .in("type", ["group", "community"]),
    ]);

  return {
    mediaCount: mediaCount ?? 0,
    starredCount: starredCount ?? 0,
    groupsCount: groupsCount ?? 0,
  };
}
