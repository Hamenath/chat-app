import AsyncStorage from "@react-native-async-storage/async-storage";
import { supabase } from "../lib/supabase";

const QUEUE_KEY = "ping_offline_message_queue_v1";

export interface QueuedMessage {
  localId: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export async function getOfflineQueue(): Promise<QueuedMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as QueuedMessage[];
  } catch {
    return [];
  }
}

export async function enqueueOfflineMessage(msg: QueuedMessage): Promise<void> {
  try {
    const current = await getOfflineQueue();
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify([...current, msg]));
  } catch {
    // ignore storage error
  }
}

export async function flushOfflineQueue(): Promise<number> {
  const queue = await getOfflineQueue();
  if (queue.length === 0) return 0;

  const remaining: QueuedMessage[] = [];
  let sentCount = 0;

  for (const item of queue) {
    const { error } = await supabase.from("messages").insert({
      conversation_id: item.conversationId,
      sender_id: item.senderId,
      type: "text",
      content: item.content,
    });
    if (error) {
      remaining.push(item);
    } else {
      sentCount += 1;
    }
  }

  try {
    await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  } catch {
    // ignore
  }
  return sentCount;
}
