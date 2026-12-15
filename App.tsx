import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { AppStateProvider } from "./src/context/AppStateContext";
import { ThemeProvider } from "./src/theme/ThemeProvider";
import { GlassChatShell } from "./src/components/GlassChatShell";
import { IntroSplash } from "./src/components/IntroSplash";

export default function App() {
  const [showIntro, setShowIntro] = useState(true);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SafeAreaView style={styles.safeArea} edges={[]}>
            <StatusBar style="light" />
            <AuthProvider>
              <AppStateProvider>
                <GlassChatShell />
                {showIntro && <IntroSplash onFinish={() => setShowIntro(false)} />}
              </AppStateProvider>
            </AuthProvider>
          </SafeAreaView>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#080C0A",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#080C0A",
  },
});
