import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { AppStateProvider } from "./src/context/AppStateContext";
import { ThemeProvider } from "./src/theme/ThemeProvider";
import { GlassChatShell } from "./src/components/GlassChatShell";
import { IntroSplash } from "./src/components/IntroSplash";
import { AuthScreen } from "./src/components/AuthScreen";
import { EMERALD_FLOW } from "./src/theme/goldenEclipse";

function RootNavigator() {
  const { session, loading } = useAuth();
  const [showIntro, setShowIntro] = useState(true);
  const [offlineBypass, setOfflineBypass] = useState(false);

  const isAuthenticated = Boolean(session) || offlineBypass;

  return (
    <>
      {isAuthenticated ? (
        <AppStateProvider>
          <GlassChatShell />
        </AppStateProvider>
      ) : (
        <AuthScreen onContinueOffline={() => setOfflineBypass(true)} />
      )}
      {showIntro && (
        <IntroSplash
          authLoading={loading}
          onFinish={() => setShowIntro(false)}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SafeAreaView style={styles.safeArea} edges={[]}>
            <StatusBar style="light" />
            <AuthProvider>
              <RootNavigator />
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
    backgroundColor: EMERALD_FLOW.bgMain,
  },
  safeArea: {
    flex: 1,
    backgroundColor: EMERALD_FLOW.bgMain,
  },
});
