# PING — Emerald Flow 2.0 Messaging App (React Native / Expo)

> A full-bleed **React Native (Expo SDK 58)** dark-mode **Emerald Flow 2.0** glassmorphism messaging app for Android & iOS — featuring the **PING** animated sonar intro, Apple iOS-style emojis, `react-native-reanimated` 60fps transitions, and edge-to-edge safe-area support.

[![Download Android APK](https://img.shields.io/badge/Download_APK-Android_Release-00D68F?style=for-the-badge&logo=android&logoColor=080C0A)](https://expo.dev/artifacts/eas/u1SlQl_LIjr0OBi_viXGlVaMm-vza6-GpBNq8nthQ3k.apk)

![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?style=flat-square&logo=expo)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript)
![Reanimated](https://img.shields.io/badge/Reanimated-v4-00D68F?style=flat-square)

---

## App Preview

<p align="center">
  <img src="./assets/glasschat-preview.jpg" alt="PING Emerald Flow 2.0 UI Preview" width="340" />
</p>

---

## All Pages & Features

| Screen | Highlights |
| --- | --- |
| **Intro Splash** (`IntroSplash.tsx`) | Dual concentric `#00D68F` emerald sonar rings, spring-tilt **PING** logo, and `EMERALD FLOW` tagline. |
| **Chats Home** (`GlassChatShell.tsx`, `SwipeableChatRow.tsx`) | Custom gallery cover header, frosted search bar, `All / Unread / Favorites / Groups` filters, swipe-right Pin/Unread, swipe-left Mute/Lock/Archive, and long-press **Chat Peek & Pop** preview. |
| **Locked & Secret Chats** | Hidden locked conversations unlocked via Secret Code in the search bar. |
| **Chat Conversation** (`ChatThreadSheet.tsx`) | Frosted header, `TODAY` date pill, emerald outgoing & dark-glass incoming bubbles, swipe-to-reply, tap-to-scroll quoted replies, long-press menu (`Reply`, `Copy`, `Forward`, `React`, `Star`, `Pin`, `Edit`, `Delete`), `4×2` attachment tray, **Apple iOS Emoji Picker**, and **Voice Note** player (`1x / 1.5x / 2x` + Transcribe). |
| **Calls & Active Call** (`CallsTab.tsx`, `ActiveCallOverlay.tsx`) | Inline call search, `All / Missed / Voice / Video` filters, swipe-to-delete, `Create Call Link`, `HD Voice` active call with blurred caller backdrop, numeric `Keypad`, video filters, and `PiP` minimize. |
| **Updates (Status & Channels)** (`UpdatesTab.tsx`) | `#00D68F` story rings, fullscreen story viewer with quick reply, `Create Status` composer, and Channels broadcast feed with `Follow` & reaction counters. |
| **Communities & Groups** (`CommunitiesTab.tsx`) | Collapsible community cards, sub-chat navigation, and in-chat **Event Scheduler** (`Going / Maybe` RSVP). |
| **New Chat** (`NewChatSheet.tsx`) | Bottom sheet with sticky search, `New Group / New Contact / Scan QR` pills, and `Frequently Contacted` rail. |
| **Profile Dashboard** (`ProfileModal.tsx`) | Full-bleed cover, `120px` avatar, `Media / Starred / Groups` interactive stat pills, `Share Profile`, `Linked Devices`, and **QR Code** modal. |
| **Settings & Privacy** (`SettingsModal.tsx`) | Inline-editable **Muthu** profile banner, `Glass blur effect` toggle, `Read receipts`, `Enter to send`, `Haptic feedback`, `Strict Security Mode`, storage bar, and `Clear all chats` confirmation. |
| **Camera Viewfinder** (`CameraModal.tsx`) | Fullscreen dark viewfinder with Flash (`Off / Auto / On`), `0.5x / 1x / 2x` zoom, recent gallery strip, and animated shutter. |

---

## Project Structure

```text
├── App.tsx                          # Root GestureHandler + SafeAreaProvider + ThemeProvider + IntroSplash
├── app.json                         # Expo config (PING, com.glasschat.app, Android edge-to-edge)
├── eas.json                         # EAS Build APK profiles (development, preview, production)
├── assets/
│   ├── icon.png                     # PING emerald app logo & default cover
│   └── glasschat-preview.jpg        # App preview screenshot
└── src/
    ├── theme/
    │   ├── goldenEclipse.ts         # EMERALD_FLOW 2.0 centralized design tokens
    │   └── ThemeProvider.tsx        # Theme context provider
    ├── context/
    │   └── AppStateContext.tsx      # Centralized chats, calls, updates, & privacy state
    ├── data/
    │   ├── chats.ts                 # Typed chat, message, poll, voice, viewOnce & event models
    │   ├── calls.ts                 # Call history models
    │   └── updates.ts               # Statuses, channels & communities models
    └── components/
        ├── IntroSplash.tsx          # Animated PING logo intro
        ├── GlassSurface.tsx         # Frosted glass wrapper with #101713 fallback
        ├── EmeraldPrimitives.tsx    # AppHeader, GlassButton, EmptyState, LoadingState
        ├── AppleEmojiText.tsx       # Inline Apple iOS emoji renderer
        ├── GlassChatShell.tsx       # Chats Home, Search, Filters, Peek & Pop, BackHandler
        ├── SwipeableChatRow.tsx     # Swipe-to-Pin/Unread/Mute/Lock/Archive chat row
        ├── FloatingNav.tsx          # 4-tab unified floating glass dock
        ├── ChatThreadSheet.tsx      # Full conversation UI, voice player, 4x2 tray & emoji picker
        ├── ChatInfoSheet.tsx        # Contact/Group info, disappearing messages & storage
        ├── CallsTab.tsx             # Call history, filters & call link
        ├── ActiveCallOverlay.tsx    # Ambient call screen, dialpad & PiP
        ├── UpdatesTab.tsx           # Status stories & Channels
        ├── CommunitiesTab.tsx       # Collapsible communities & Event RSVP
        ├── NewChatSheet.tsx         # New chat & contact picker
        ├── ProfileModal.tsx         # Personal identity dashboard & QR modal
        ├── SettingsModal.tsx        # Settings, privacy toggles & storage breakdown
        └── CameraModal.tsx          # Media capture viewfinder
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
