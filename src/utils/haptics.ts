import * as Haptics from "expo-haptics";

let hapticsEnabled = true;

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
}

export function getHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export async function triggerImpact(
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light
): Promise<void> {
  if (!hapticsEnabled) return;
  try {
    await Haptics.impactAsync(style);
  } catch {
    // ignore on unsupported devices
  }
}

export async function triggerNotification(
  type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success
): Promise<void> {
  if (!hapticsEnabled) return;
  try {
    await Haptics.notificationAsync(type);
  } catch {
    // ignore on unsupported devices
  }
}
