import { Share } from "react-native";
import { supabase } from "../lib/supabase";

export type CallKind = "voice" | "video";
export type CallState = "ringing" | "connected" | "missed" | "ended";

export interface LiveCallRecord {
  id: string;
  caller_id: string;
  callee_id: string;
  conversation_id: string | null;
  type: CallKind;
  status: CallState;
  duration_sec: number;
  started_at: string;
  ended_at: string | null;
}

export async function fetchCallHistory(
  userId: string
): Promise<LiveCallRecord[]> {
  const { data, error } = await supabase
    .from("calls")
    .select(
      "id, caller_id, callee_id, conversation_id, type, status, duration_sec, started_at, ended_at"
    )
    .or(`caller_id.eq.${userId},callee_id.eq.${userId}`)
    .order("started_at", { ascending: false })
    .limit(50);

  if (error || !data) return [];
  return data as LiveCallRecord[];
}

export async function startCall(params: {
  callerId: string;
  calleeId: string;
  conversationId?: string | null;
  type: CallKind;
}): Promise<LiveCallRecord | null> {
  const { data, error } = await supabase
    .from("calls")
    .insert({
      caller_id: params.callerId,
      callee_id: params.calleeId,
      conversation_id: params.conversationId ?? null,
      type: params.type,
      status: "ringing",
      started_at: new Date().toISOString(),
    })
    .select(
      "id, caller_id, callee_id, conversation_id, type, status, duration_sec, started_at, ended_at"
    )
    .single<LiveCallRecord>();

  if (error || !data) return null;
  return data;
}

export async function acceptCall(callId: string): Promise<void> {
  await supabase
    .from("calls")
    .update({ status: "connected" })
    .eq("id", callId);
}

export async function endCall(
  callId: string,
  durationSec: number
): Promise<void> {
  await supabase
    .from("calls")
    .update({
      status: "ended",
      duration_sec: durationSec,
      ended_at: new Date().toISOString(),
    })
    .eq("id", callId);
}

export async function markCallMissed(callId: string): Promise<void> {
  await supabase
    .from("calls")
    .update({
      status: "missed",
      ended_at: new Date().toISOString(),
    })
    .eq("id", callId);
}

export async function deleteCallLog(callId: string): Promise<void> {
  await supabase.from("calls").delete().eq("id", callId);
}

export async function createCallLink(
  userId: string,
  type: CallKind = "video"
): Promise<string> {
  const link = `ping://call/${userId.slice(0, 8)}-${Date.now().toString(36)}?type=${type}`;
  await Share.share({
    message: `Join my PING ${type} call: ${link}`,
  });
  return link;
}
