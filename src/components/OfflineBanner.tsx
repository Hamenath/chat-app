import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { flushOfflineQueue } from "../services/offlineQueue";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    let mounted = true;

    const checkConnection = async () => {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        await fetch("https://clients3.google.com/generate_204", {
          method: "HEAD",
          signal: controller.signal,
        });
        clearTimeout(timer);
        if (mounted) {
          setIsOffline((prev) => {
            if (prev) {
              void flushOfflineQueue();
            }
            return false;
          });
        }
      } catch {
        if (mounted) {
          setIsOffline(true);
        }
      }
    };

    void checkConnection();
    const interval = setInterval(() => {
      void checkConnection();
    }, 8000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <View style={styles.banner}>
      <MaterialIcons name="wifi-off" size={14} color="#00D68F" />
      <Text style={styles.text}>Waiting for network...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "rgba(16, 23, 19, 0.94)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0, 214, 143, 0.25)",
    paddingVertical: 6,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  text: {
    color: "#A3AEA7",
    fontSize: 12,
    fontWeight: "600",
  },
});
