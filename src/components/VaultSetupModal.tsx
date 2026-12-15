import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { setBiometricsEnabled, setSecretCode } from "../services/vaultService";
import { GlassSurface } from "./GlassSurface";

interface VaultSetupModalProps {
  visible: boolean;
  onClose: () => void;
  onComplete: () => void;
  glassEnabled?: boolean;
}

export function VaultSetupModal({
  visible,
  onClose,
  onComplete,
  glassEnabled = true,
}: VaultSetupModalProps) {
  const [code, setCode] = useState("");
  const [biometrics, setBiometrics] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const trimmed = code.trim();
    if (trimmed.length < 4 || trimmed.length > 12) {
      setError("Secret code must be 4–12 characters.");
      return;
    }
    setError(null);
    await setSecretCode(trimmed);
    await setBiometricsEnabled(biometrics);
    setCode("");
    onComplete();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <GlassSurface
          glassEnabled={glassEnabled}
          intensity={65}
          style={styles.card}
        >
          <View style={styles.iconWrap}>
            <MaterialIcons name="lock" size={26} color="#00D68F" />
          </View>
          <Text style={styles.title}>Set Secret Code</Text>
          <Text style={styles.sub}>
            Type this code into the Chats search bar to reveal your locked
            conversations.
          </Text>

          <TextInput
            value={code}
            onChangeText={(t) => {
              setCode(t);
              setError(null);
            }}
            placeholder="4–12 characters (e.g. 7788)"
            placeholderTextColor="#747F78"
            maxLength={12}
            autoFocus
            style={styles.input}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.bioRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bioTitle}>Biometric Unlock</Text>
              <Text style={styles.bioSub}>
                Require fingerprint or face unlock
              </Text>
            </View>
            <Switch
              value={biometrics}
              onValueChange={setBiometrics}
              trackColor={{ false: "rgba(255,255,255,0.2)", true: "#00D68F" }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={() => void handleSave()}
              style={styles.saveBtn}
            >
              <Text style={styles.saveText}>Lock Chat</Text>
            </Pressable>
          </View>
        </GlassSurface>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  card: {
    borderRadius: 26,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(0,214,143,0.28)",
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,214,143,0.14)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  title: {
    color: "#F5F8F6",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
  },
  sub: {
    color: "#A3AEA7",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },
  input: {
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 14,
    color: "#F5F8F6",
    fontSize: 16,
    textAlign: "center",
    letterSpacing: 2,
  },
  error: {
    color: "#FF4D5E",
    fontSize: 12,
    textAlign: "center",
  },
  bioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  bioTitle: {
    color: "#F5F8F6",
    fontSize: 14,
    fontWeight: "600",
  },
  bioSub: {
    color: "#747F78",
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.07)",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    color: "#A3AEA7",
    fontSize: 14,
    fontWeight: "600",
  },
  saveBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#00D68F",
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: {
    color: "#080C0A",
    fontSize: 14,
    fontWeight: "700",
  },
});
