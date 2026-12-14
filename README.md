# GlassChat — Editorial Liquid Glass Messaging UI

> An Android flagship (`412 × 915`, `9:20` aspect ratio & full-bleed responsive mobile) dark-mode **Liquid Glass** messaging interface built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, and **GSAP** — pairing an editorial portrait hero, frosted refraction surfaces, and fluid micro-interactions.

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss)
![GSAP](https://img.shields.io/badge/GSAP-Animations-88CE02?style=flat-square&logo=greensock)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)

---

## App Preview

<p align="center">
  <img src="./public/screenshots/glasschat-preview.jpg" alt="GlassChat Editorial Liquid Glass UI Preview" width="340" />
</p>

---

## Key Highlights

- **Android Flagship Shell (`412 × 915`, `9:20` aspect ratio, `38px` radius):** Responsive full-bleed on mobile devices, with an Android center punch-hole camera, status bar, and gesture navigation pill.
- **Seamless Editorial Hero:** Top `430px` portrait header with a multi-stop `#121212` gradient scrim that fades smoothly behind the frosted-glass search bar and filter pills.
- **Liquid Glass Surfaces:** Translucent `backdrop-filter: blur(26px) saturate(180%)` layers with specular inner rim highlights and a solid `#141A20` low-performance fallback toggle in **Settings**.
- **GSAP Motion Choreography:**
  - Mount timeline: portrait settle, title & subtitle reveal, search/filter stagger, chat row cascade, and elastic floating dock entrance.
  - Interactive transitions: filter re-stagger, `250ms` tab crossfades, `300ms` slide-in conversation drawer, and spring message-bubble send animations.
- **5-Tab Floating Dock & Live Thread View:** Switch between **Calls**, **Communities**, **Chats**, **Settings**, and **Profile**, filter/search conversations in real time, and open any chat to send messages.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Turbopack) |
| Styling | Tailwind CSS v4 (`@theme inline`) + Custom Liquid Glass CSS |
| Animation | GSAP 3 (`gsap.context` & timelines) |
| Language | TypeScript + React 19 |
| Typography & Icons | Inter & Google Material Symbols Outlined |

---

## Project Structure

```text
src/
├── app/
│   ├── globals.css          # Tailwind v4 theme tokens & liquid glass utilities
│   ├── layout.tsx           # Root layout, Inter & Material Symbols fonts
│   └── page.tsx             # Main entry rendering GlassChatShell
├── components/
│   ├── GlassChatShell.tsx   # iPhone frame, hero header, filters, chat list & tabs
│   ├── FloatingNav.tsx      # 5-element floating bottom navigation + home indicator
│   └── ChatThreadSheet.tsx  # GSAP slide-in conversation drawer & composer
└── data/
    └── chats.ts             # Typed chat, message, and call seed data
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
# Production build check
npm run build
```
