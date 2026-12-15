import * as SecureStore from "expo-secure-store";
import * as LocalAuthentication from "expo-local-authentication";

const SECRET_CODE_KEY = "ping_vault_secret_code";
const BIOMETRICS_KEY = "ping_vault_biometrics_enabled";

export async function hasSecretCode(): Promise<boolean> {
  try {
    const val = await SecureStore.getItemAsync(SECRET_CODE_KEY);
    return Boolean(val && val.length > 0);
  } catch {
    return false;
  }
}

export async function setSecretCode(code: string): Promise<void> {
  await SecureStore.setItemAsync(SECRET_CODE_KEY, code.trim());
}

export async function verifySecretCode(input: string): Promise<boolean> {
  try {
    const trimmed = input.trim();
    if (!trimmed) return false;
    const stored = await SecureStore.getItemAsync(SECRET_CODE_KEY);
    return Boolean(stored && stored === trimmed);
  } catch {
    return false;
  }
}

export async function isBiometricsEnabled(): Promise<boolean> {
  try {
    const val = await SecureStore.getItemAsync(BIOMETRICS_KEY);
    return val === "true";
  } catch {
    return false;
  }
}

export async function setBiometricsEnabled(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRICS_KEY, enabled ? "true" : "false");
}

export async function authenticateBiometric(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) return false;
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) return false;
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: "Unlock Secret Chats",
      cancelLabel: "Cancel",
      fallbackLabel: "Use Secret Code",
    });
    return res.success;
  } catch {
    return false;
  }
}
