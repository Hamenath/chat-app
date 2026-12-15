# PING — Emerald Flow 2.0 Messaging App (React Native / Expo)

> A full-bleed **React Native (Expo)** dark-mode **Emerald Flow 2.0** glassmorphism messaging app for Android & iOS — featuring **PING** animated intro, Apple iOS emojis, `react-native-reanimated` transitions, and edge-to-edge safe-area support.

[![Download Android APK](https://img.shields.io/badge/Download_APK-Android_Release-00D68F?style=for-the-badge&logo=android&logoColor=080C0A)](https://expo.dev/artifacts/eas/u1SlQl_LIjr0OBi_viXGlVaMm-vza6-GpBNq8nthQ3k.apk)

![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript)
![Reanimated](https://img.shields.io/badge/Reanimated-v4-FF4D5E?style=flat-square)

---

## App Preview

<p align="center">
  <img src="./assets/glasschat-preview.jpg" alt="GlassChat Editorial Liquid Glass UI Preview" width="340" />
</p>

---

## Key Highlights

- **Edge-to-Edge Safe Areas:** Wrapped in `GestureHandlerRootView`, `SafeAreaProvider`, and `SafeAreaView` (`react-native-safe-area-context`) so the hero portrait bleeds behind the real device status bar without any fake OS chrome.
- **Native Liquid Glass (`expo-blur`):** Translucent `BlurView` (`experimentalBlurMethod="dimezisBlurView"` on Android) with a solid `#141A20` low-performance fallback toggle in **Settings**.
- **Reanimated Transitions:** Smooth native `FadeInDown`, `FadeInUp`, `SlideInRight`/`SlideOutRight`, and `SlideInDown`/`SlideOutDown` animations across sheets and overlays.
- **Interactive Screens:**
  - **Chats:** Live search, filter pills (`All`, `Unread`, `Favorites`, `Groups`), and `FlatList` conversation rows.
  - **Chat Thread:** Slide-in conversation drawer with `KeyboardAvoidingView`, gradient sent bubbles, and live message sending.
  - **New Chat Sheet:** Bottom sheet contact picker triggered from the `+` button.
  - **Calls & Active Call:** Call history with live ringing/timer screen, speaker/video/mute toggles, and end-call action.
  - **Groups, Settings & Profile:** Interactive group cards, live glass blur toggle, and profile view.

---

## Project Structure

```text
├── App.tsx                       # Root GestureHandler + SafeAreaProvider + StatusBar
├── app.json                      # Expo config (dark mode, Android edge-to-edge)
├── assets/
│   └── glasschat-preview.jpg     # App preview screenshot
└── src/
    ├── components/
    │   ├── GlassSurface.tsx      # expo-blur wrapper with #141A20 fallback
    │   ├── GlassChatShell.tsx    # Main shell, hero header, filters, tabs
    │   ├── FloatingNav.tsx       # 5-element floating glass bottom navigation
    │   ├── ChatThreadSheet.tsx   # Slide-in conversation drawer & composer
    │   ├── NewChatSheet.tsx      # Bottom sheet contact picker
    │   └── ActiveCallOverlay.tsx # Full-screen voice/video call overlay
    └── data/
        └── chats.ts              # Typed chat, message, and call seed data
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start
```

Press **`a`** for Android, **`i`** for iOS, or scan the QR code with **Expo Go**.
