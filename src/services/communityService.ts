import { supabase } from "../lib/supabase";

export interface LiveCommunityRecord {
  id: string;
  title: string;
  avatar_url: string | null;
  created_by: string | null;
  created_at: string;
}

export interface LiveCommunityEvent {
  id: string;
  community_id: string;
  title: string;
  description: string | null;
  starts_at: string;
  location: string | null;
  going_count: number;
  maybe_count: number;
  my_rsvp: "going" | "maybe" | "none";
}

export async function fetchCommunities(
  userId: string
): Promise<LiveCommunityRecord[]> {
  const { data: memberRows } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", userId);

  const ids = (memberRows ?? []).map((r) => r.conversation_id as string);
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, avatar_url, created_by, created_at")
    .eq("type", "community")
    .in("id", ids)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as LiveCommunityRecord[];
}

export async function createCommunity(params: {
  title: string;
  avatarUrl?: string | null;
  createdBy: string;
}): Promise<string | null> {
  const { data: conv, error } = await supabase
    .from("conversations")
    .insert({
      type: "community",
      title: params.title.trim(),
      avatar_url: params.avatarUrl ?? null,
      created_by: params.createdBy,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !conv) return null;

  await supabase.from("conversation_members").insert({
    conversation_id: conv.id,
    user_id: params.createdBy,
    role: "admin",
  });

  return conv.id;
}

export async function joinCommunity(
  communityId: string,
  userId: string
): Promise<void> {
  await supabase.from("conversation_members").upsert({
    conversation_id: communityId,
    user_id: userId,
    role: "member",
  });
}

export async function leaveCommunity(
  communityId: string,
  userId: string
): Promise<void> {
  await supabase
    .from("conversation_members")
    .delete()
    .eq("conversation_id", communityId)
    .eq("user_id", userId);
}

export async function fetchCommunityEvents(
  communityId: string,
  userId: string
): Promise<LiveCommunityEvent[]> {
  const { data: events, error } = await supabase
    .from("community_events")
    .select("id, community_id, title, description, starts_at, location")
    .eq("community_id", communityId)
    .order("starts_at", { ascending: true });

  if (error || !events) return [];

  const eventIds = events.map((e) => e.id as string);
  if (eventIds.length === 0) return [];

  const { data: rsvps } = await supabase
    .from("event_rsvps")
    .select("event_id, user_id, status")
    .in("event_id", eventIds);

  return events.map((ev) => {
    const evRsvps = (rsvps ?? []).filter((r) => r.event_id === ev.id);
    const going_count = evRsvps.filter((r) => r.status === "going").length;
    const maybe_count = evRsvps.filter((r) => r.status === "maybe").length;
    const mine = evRsvps.find((r) => r.user_id === userId);
    return {
      id: ev.id as string,
      community_id: ev.community_id as string,
      title: ev.title as string,
      description: (ev.description as string | null) ?? null,
      starts_at: ev.starts_at as string,
      location: (ev.location as string | null) ?? null,
      going_count,
      maybe_count,
      my_rsvp: (mine?.status as "going" | "maybe") ?? "none",
    };
  });
}

export async function createEvent(params: {
  communityId: string;
  createdBy: string;
  title: string;
  description?: string;
  startsAt: string;
  location?: string;
}): Promise<boolean> {
  const { error } = await supabase.from("community_events").insert({
    community_id: params.communityId,
    created_by: params.createdBy,
    title: params.title.trim(),
    description: params.description?.trim() ?? null,
    starts_at: params.startsAt,
    location: params.location?.trim() ?? null,
  });
  return !error;
}

export async function setEventRsvp(
  eventId: string,
  userId: string,
  status: "going" | "maybe" | "none"
): Promise<void> {
  if (status === "none") {
    await supabase
      .from("event_rsvps")
      .delete()
      .eq("event_id", eventId)
      .eq("user_id", userId);
    return;
  }
  await supabase.from("event_rsvps").upsert({
    event_id: eventId,
    user_id: userId,
    status,
  });
}
