import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import Constants from "expo-constants";
import { supabase } from "../lib/supabase";

let activeConversationId: string | null = null;

export function setActiveNotificationConversation(conversationId: string | null) {
  activeConversationId = conversationId;
}

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as
      | { conversationId?: string }
      | undefined;
    const isViewingSameChat =
      Boolean(activeConversationId) &&
      data?.conversationId === activeConversationId;

    return {
      shouldShowAlert: !isViewingSameChat,
      shouldShowBanner: !isViewingSameChat,
      shouldShowList: !isViewingSameChat,
      shouldPlaySound: !isViewingSameChat,
      shouldSetBadge: !isViewingSameChat,
    };
  },
});

export async function registerForPushNotificationsAsync(
  userId: string
): Promise<string | null> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("ping_messages", {
        name: "PING Messages",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#00D68F",
        sound: "default",
      });
    }

    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") {
      return null;
    }

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ??
      Constants.easConfig?.projectId;
    const tokenRes = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    const token = tokenRes.data;
    if (token) {
      console.log("[PING Push] Expo Push Token:", token);
      await supabase
        .from("profiles")
        .update({ push_token: token })
        .eq("id", userId);
    }
    return token;
  } catch (err) {
    console.warn("[PING Push] Registration skipped:", err);
    return null;
  }
}

export async function clearPushTokenAsync(userId: string): Promise<void> {
  try {
    await supabase
      .from("profiles")
      .update({ push_token: null })
      .eq("id", userId);
  } catch {
    // ignore cleanup error
  }
}
