import { EventData, HERO_PORTRAIT_URL } from "./chats";

export interface StatusStory {
  id: string;
  userName: string;
  avatar: string;
  time: string;
  viewed: boolean;
  kind: "text" | "image";
  text?: string;
  bgColor?: string;
  imageUri?: string;
  reactions: string[];
}

export interface ChannelItem {
  id: string;
  name: string;
  avatar: string;
  followers: string;
  following: boolean;
  latestPost: string;
  time: string;
  reactions: { emoji: string; count: number; reacted?: boolean }[];
}

export interface CommunityGroup {
  id: string;
  name: string;
  chatId: string;
  unread: number;
  isAnnouncement?: boolean;
}

export interface CommunityItem {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  expanded: boolean;
  groups: CommunityGroup[];
  upcomingEvent: EventData;
}

export const INITIAL_STATUSES: StatusStory[] = [
  {
    id: "st-1",
    userName: "Mahsa Nasiri",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDX_EIQWNYby_ckIYeCnGZrp-5ZJ3bcVCGf8n9fSL4UT_OX5Wd4G9OoEXodN2eHGP_2xnD5JYAeD2XLFcIdVwjpm4XZJ_grTy_w2I5BmVK3bZVRUMsPnVIGHMIoBMCLy_hjC3xbuUzGKe9erg100tiDIQr0_wrF4udS604WBWovrB4_6nLf0OOBO18NeqlsEfvw2Y6ByX4tGhMsczMCKAZRhTIbpOUkZLmOJkI2_LEFLYEWHQ-I9g",
    time: "18m ago",
    viewed: false,
    kind: "image",
    imageUri: HERO_PORTRAIT_URL,
    text: "Behind the scenes from today's editorial shoot ✨",
    reactions: [],
  },
  {
    id: "st-2",
    userName: "Biggie Buddy",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDN2_4mgLnibMH7ZZ7Jebduls7Gy3w-wGvIiClWP0scUMhs7G71Vtgmn7JMaRE4ORUcvBBZQwQxrUFc4rtLIylYtZ30J9JRsIJrQSSiyU0GUuD_Vb_hZI7QLlLatkLAiPEHK99-8rz_kiq4LDBHbWn4aOL5RgjDUDN6Cf1998eF7efRoJrmuhhJpcQJh1PL-3gFKnBkHFb9vuI6hEjXK2ZxPTOV3DHCWzUVVa_A5Pa9CTTFNcTIvOGN",
    time: "1h ago",
    viewed: false,
    kind: "text",
    text: "Shipping GlassChat v2 tonight 🚀",
    bgColor: "#1B3A5C",
    reactions: [],
  },
  {
    id: "st-3",
    userName: "Bestie!",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCkrjiFMTj6J9paCxFmtGtvKpndkPLQEbrxvt2O_3qdtcOmF-Rw2TsYnK7T1DroMIjUa-0wSOtnh64I-Vp2G5EEib2jfK7_d1RJQHKobZ6V1LSk3cOeBhxI7dDXNPvG7JlvFeOKCEBjOCafTACpRWQMVFp-ir-kbonRPNTrtaYEE2zQgFQk7LPFtjeksf05FjPVP98aV7IU2m4Fd_QEJi5B6DWh4wdEmFeWvyZ5lHYExL29WzrUOTs5",
    time: "3h ago",
    viewed: true,
    kind: "text",
    text: "Matcha run anyone? 🍵",
    bgColor: "#128C7E",
    reactions: [],
  },
];

export const INITIAL_CHANNELS: ChannelItem[] = [
  {
    id: "ch-1",
    name: "Design & Motion Weekly",
    avatar: HERO_PORTRAIT_URL,
    followers: "148K",
    following: true,
    latestPost: "Liquid Glass 2.0: Balancing specular rims with high-contrast dark mode.",
    time: "24m ago",
    reactions: [
      { emoji: "🔥", count: 412, reacted: true },
      { emoji: "❤️", count: 289 },
    ],
  },
  {
    id: "ch-2",
    name: "Expo & React Native",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDN2_4mgLnibMH7ZZ7Jebduls7Gy3w-wGvIiClWP0scUMhs7G71Vtgmn7JMaRE4ORUcvBBZQwQxrUFc4rtLIylYtZ30J9JRsIJrQSSiyU0GUuD_Vb_hZI7QLlLatkLAiPEHK99-8rz_kiq4LDBHbWn4aOL5RgjDUDN6Cf1998eF7efRoJrmuhhJpcQJh1PL-3gFKnBkHFb9vuI6hEjXK2ZxPTOV3DHCWzUVVa_A5Pa9CTTFNcTIvOGN",
    followers: "920K",
    following: false,
    latestPost: "SDK 58 is live with edge-to-edge Android support and Reanimated v4.",
    time: "2h ago",
    reactions: [
      { emoji: "🚀", count: 1204 },
      { emoji: "👍", count: 640 },
    ],
  },
];

export const INITIAL_COMMUNITIES: CommunityItem[] = [
  {
    id: "com-1",
    name: "Design & Art Collective",
    description: "Creative critiques, travel plans & studio meetups",
    memberCount: 64,
    expanded: true,
    groups: [
      {
        id: "cg-0",
        name: "Announcements",
        chatId: "art-club",
        unread: 1,
        isAnnouncement: true,
      },
      { id: "cg-1", name: "Art Club", chatId: "art-club", unread: 0 },
      { id: "cg-2", name: "NY Trip", chatId: "ny-trip", unread: 0 },
    ],
    upcomingEvent: {
      id: "ev-com-1",
      title: "Winter Studio Showcase",
      dateText: "Sun, Dec 20 · 6:30 PM",
      location: "Pier 27 Studio",
      rsvp: "going",
      goingCount: 19,
    },
  },
];
