import { isSupabaseConfigured, supabase } from "../lib/supabase";

export interface ProfileSummary {
  id: string;
  username: string | null;
  full_name: string;
  bio: string;
  avatar_url: string | null;
  is_online: boolean;
}

export async function searchProfiles(
  query: string,
  excludeUserId?: string
): Promise<ProfileSummary[]> {
  if (!isSupabaseConfigured) return [];

  const q = query.trim();
  let req = supabase
    .from("profiles")
    .select("id, username, full_name, bio, avatar_url, is_online")
    .limit(25);

  if (excludeUserId) {
    req = req.neq("id", excludeUserId);
  }

  if (q.length > 0) {
    req = req.or(`full_name.ilike.%${q}%,username.ilike.%${q}%`);
  }

  const { data, error } = await req.returns<ProfileSummary[]>();
  if (error || !data) return [];
  return data;
}

export async function getOrCreateDirectConversation(
  currentUserId: string,
  targetUserId: string
): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const { data: myMemberships } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", currentUserId)
    .returns<{ conversation_id: string }[]>();

  const myIds = (myMemberships ?? []).map((m) => m.conversation_id);
  if (myIds.length > 0) {
    const { data: shared } = await supabase
      .from("conversation_members")
      .select("conversation_id")
      .eq("user_id", targetUserId)
      .in("conversation_id", myIds)
      .returns<{ conversation_id: string }[]>();

    if (shared && shared.length > 0) {
      const { data: directConv } = await supabase
        .from("conversations")
        .select("id")
        .in(
          "id",
          shared.map((s) => s.conversation_id)
        )
        .eq("type", "direct")
        .limit(1)
        .maybeSingle<{ id: string }>();

      if (directConv?.id) return directConv.id;
    }
  }

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({
      type: "direct",
      created_by: currentUserId,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) return null;

  await supabase.from("conversation_members").insert([
    { conversation_id: created.id, user_id: currentUserId, role: "owner" },
    { conversation_id: created.id, user_id: targetUserId, role: "member" },
  ]);

  return created.id;
}

export async function createGroupConversation(
  currentUserId: string,
  title: string,
  memberIds: string[]
): Promise<string | null> {
  if (!isSupabaseConfigured) return null;

  const { data: created, error } = await supabase
    .from("conversations")
    .insert({
      type: "group",
      title: title.trim() || "New Group",
      created_by: currentUserId,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !created) return null;

  const uniqueMembers = Array.from(new Set(memberIds)).filter(
    (id) => id !== currentUserId
  );

  await supabase.from("conversation_members").insert([
    { conversation_id: created.id, user_id: currentUserId, role: "owner" },
    ...uniqueMembers.map((uid) => ({
      conversation_id: created.id,
      user_id: uid,
      role: "member",
    })),
  ]);

  return created.id;
}
