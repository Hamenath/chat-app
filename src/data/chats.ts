export type FilterKey = "all" | "unread" | "favorites" | "groups";
export type NavTab = "chats" | "updates" | "communities" | "calls";
export type DisappearingTimer = "off" | "24h" | "7d" | "90d";
export type MessageStatus = "sent" | "delivered" | "read";
export type MessageType =
  | "text"
  | "image"
  | "voice"
  | "poll"
  | "viewOnce"
  | "event"
  | "document";

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  votedByMe?: boolean;
}

export interface EventData {
  id: string;
  title: string;
  dateText: string;
  location: string;
  rsvp: "going" | "maybe" | "none";
  goingCount: number;
}

export interface ReplyPreview {
  messageId: string;
  senderName: string;
  text: string;
}

export interface MessageItem {
  id: string;
  sender: "them" | "me";
  senderName?: string;
  type: MessageType;
  text: string;
  time: string;
  createdAt: number;
  status?: MessageStatus;
  reactions?: string[];
  starred?: boolean;
  pinned?: boolean;
  edited?: boolean;
  forwarded?: boolean;
  forwardedFrom?: string;
  deletedForEveryone?: boolean;
  replyTo?: ReplyPreview;
  imageUri?: string;
  fileName?: string;
  fileSize?: string;
  fileExt?: string;
  durationSec?: number;
  transcription?: string;
  pollOptions?: PollOption[];
  viewOnceOpened?: boolean;
  viewOnceKind?: "photo" | "voice";
  eventData?: EventData;
}

export interface ChatItem {
  id: string;
  name: string;
  username?: string;
  phone?: string;
  bio?: string;
  preview: string;
  time: string;
  unreadCount: number;
  isFavorite: boolean;
  isGroup: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  isMuted?: boolean;
  isLocked?: boolean;
  online?: boolean;
  presenceText?: "online" | "typing..." | "recording audio..." | "last seen recently";
  disappearingTimer?: DisappearingTimer;
  storageMb?: number;
  avatar: string;
  messages: MessageItem[];
}

export const HERO_PORTRAIT_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrAl7mX6xCExUzHCnqZqgkMbJ92cYvPiC-zLCGk9ZdqrvGYK311bZtKQbyKHblc89kJYBLAJxtYwVGWgDyg8pz7WS1kk_bimoxPy3py_G-hn8NNLyn2h-gGSJkzJn4oonUO1VhAYawjti9Jtp0jC8pa5eiiABPRhpG2y47s7UYhkxn5bVXpC9qdfk7jPB_kvz3yLfBTHAFuvu-maSQy1huBUrutRwoP320hprVyk460wniXFAz2t9RYtzjGU2pNNncugvw";

const NOW = Date.now();

export const INITIAL_CHATS: ChatItem[] = [
  {
    id: "mahsa-nasiri",
    name: "Mahsa Nasiri",
    username: "@mahsa.studio",
    phone: "+1 (415) 890-3412",
    bio: "Creative Director · San Francisco",
    preview: "How's yesterday meetup?",
    time: "12:27 PM",
    unreadCount: 1,
    isFavorite: true,
    isGroup: false,
    isPinned: true,
    online: true,
    presenceText: "online",
    disappearingTimer: "off",
    storageMb: 42.6,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDX_EIQWNYby_ckIYeCnGZrp-5ZJ3bcVCGf8n9fSL4UT_OX5Wd4G9OoEXodN2eHGP_2xnD5JYAeD2XLFcIdVwjpm4XZJ_grTy_w2I5BmVK3bZVRUMsPnVIGHMIoBMCLy_hjC3xbuUzGKe9erg100tiDIQr0_wrF4udS604WBWovrB4_6nLf0OOBO18NeqlsEfvw2Y6ByX4tGhMsczMCKAZRhTIbpOUkZLmOJkI2_LEFLYEWHQ-I9g",
    messages: [
      {
        id: "m1",
        sender: "me",
        type: "text",
        text: "Just got back from the studio, finally catching my breath.",
        time: "12:18 PM",
        createdAt: NOW - 10 * 60 * 1000,
        status: "read",
      },
      {
        id: "m2",
        sender: "them",
        senderName: "Mahsa Nasiri",
        type: "voice",
        text: "Voice note",
        time: "12:24 PM",
        createdAt: NOW - 6 * 60 * 1000,
        durationSec: 18,
        transcription:
          "Hey! Everyone stayed way later than planned, we should definitely do a follow-up coffee.",
        reactions: ["❤️"],
      },
      {
        id: "m3",
        sender: "them",
        senderName: "Mahsa Nasiri",
        type: "text",
        text: "How's yesterday meetup?",
        time: "12:27 PM",
        createdAt: NOW - 2 * 60 * 1000,
        starred: true,
      },
    ],
  },
  {
    id: "biggie-buddy",
    name: "Biggie Buddy",
    username: "@biggie_dev",
    phone: "+1 (650) 412-9901",
    bio: "Shipping prototypes at 2am",
    preview: "leaning in curiously What was it about the...",
    time: "12:13 PM",
    unreadCount: 0,
    isFavorite: true,
    isGroup: false,
    online: true,
    presenceText: "typing...",
    disappearingTimer: "7d",
    storageMb: 18.2,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDN2_4mgLnibMH7ZZ7Jebduls7Gy3w-wGvIiClWP0scUMhs7G71Vtgmn7JMaRE4ORUcvBBZQwQxrUFc4rtLIylYtZ30J9JRsIJrQSSiyU0GUuD_Vb_hZI7QLlLatkLAiPEHK99-8rz_kiq4LDBHbWn4aOL5RgjDUDN6Cf1998eF7efRoJrmuhhJpcQJh1PL-3gFKnBkHFb9vuI6hEjXK2ZxPTOV3DHCWzUVVa_A5Pa9CTTFNcTIvOGN",
    messages: [
      {
        id: "b1",
        sender: "me",
        type: "text",
        text: "Wait until you hear the pitch from yesterday.",
        time: "12:08 PM",
        createdAt: NOW - 25 * 60 * 1000,
        status: "read",
      },
      {
        id: "b2",
        sender: "them",
        senderName: "Biggie Buddy",
        type: "text",
        text: "leaning in curiously What was it about the prototype?",
        time: "12:13 PM",
        createdAt: NOW - 20 * 60 * 1000,
      },
    ],
  },
  {
    id: "bestie",
    name: "Bestie!",
    username: "@bestie_xo",
    phone: "+1 (212) 774-0911",
    bio: "Coffee first.",
    preview: "Spill the tea, what happened?!",
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: true,
    isGroup: false,
    isLocked: true,
    online: false,
    presenceText: "last seen recently",
    disappearingTimer: "24h",
    storageMb: 9.4,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCkrjiFMTj6J9paCxFmtGtvKpndkPLQEbrxvt2O_3qdtcOmF-Rw2TsYnK7T1DroMIjUa-0wSOtnh64I-Vp2G5EEib2jfK7_d1RJQHKobZ6V1LSk3cOeBhxI7dDXNPvG7JlvFeOKCEBjOCafTACpRWQMVFp-ir-kbonRPNTrtaYEE2zQgFQk7LPFtjeksf05FjPVP98aV7IU2m4Fd_QEJi5B6DWh4wdEmFeWvyZ5lHYExL29WzrUOTs5",
    messages: [
      {
        id: "be1",
        sender: "them",
        senderName: "Bestie!",
        type: "text",
        text: "Spill the tea, what happened?!",
        time: "Yesterday",
        createdAt: NOW - 24 * 60 * 60 * 1000,
      },
    ],
  },
  {
    id: "ny-trip",
    name: "NY Trip",
    bio: "SoHo + Brooklyn weekend crew",
    preview: "You turned on admin approval to join this...",
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: false,
    isGroup: true,
    disappearingTimer: "off",
    storageMb: 112.8,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCi19EhARhr96pQQLK0vQDRO4XTKa0f9damv57F9uOC6F5viMy3aYdXdzyOqHRPKCvItQpHhd1DSd1SVxZVRzDUFc1zezAuB7GAQrpdaJ1ZICdCPGIoL6uUqcoJDbht4L4NYqSew-IN_HGiNUaGkwIW4bXLmT3psPGI-EnAYuzT45HFvoU955_w7bdpKUv2_hsdTmgecRMPdESwAMFfi4giaubMqsBdxSXcqGNluZYIgFLsa5_10tHE",
    messages: [
      {
        id: "ny1",
        sender: "them",
        senderName: "Alex",
        type: "poll",
        text: "Where should we stay in Manhattan?",
        time: "Yesterday",
        createdAt: NOW - 22 * 60 * 60 * 1000,
        pollOptions: [
          { id: "p1", label: "SoHo Loft", votes: 4, votedByMe: true },
          { id: "p2", label: "Williamsburg Hotel", votes: 2 },
          { id: "p3", label: "Lower East Side", votes: 1 },
        ],
      },
      {
        id: "ny2",
        sender: "me",
        type: "text",
        text: "You turned on admin approval to join this group.",
        time: "Yesterday",
        createdAt: NOW - 20 * 60 * 60 * 1000,
        status: "delivered",
      },
    ],
  },
  {
    id: "art-club",
    name: "Art Club",
    bio: "Weekly gallery walks & critiques",
    preview: 'You created group "Art Club"',
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: false,
    isGroup: true,
    disappearingTimer: "off",
    storageMb: 64.0,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrByi0_Wa5_QnTMG3h3RYwY7YyNf-HfTa1jN-dqm06JDx_rJHwgxbW_qDcKFVd6sHk7FGLBuduT5aRlO5g3IhxEUORcfhxDbBG8V72gWESDWRVYB2_OlmweMErmdnm6J6itciOiut1j7yMjdo-bQBxjxqAf0RIu2rEK7wTZr1Nyq9Qymn1EeLnWllwyIlK5rliRNHqGwMZtSNsB8UU3RjhmJ7oD9VHwDQW_h3mL5EC9UZTEoKZkFLklT_yo",
    messages: [
      {
        id: "ac1",
        sender: "me",
        type: "text",
        text: 'You created group "Art Club"',
        time: "Yesterday",
        createdAt: NOW - 28 * 60 * 60 * 1000,
        status: "read",
      },
      {
        id: "ac2",
        sender: "them",
        senderName: "Maya",
        type: "event",
        text: "Saturday Gallery Walk",
        time: "Yesterday",
        createdAt: NOW - 26 * 60 * 60 * 1000,
        eventData: {
          id: "ev1",
          title: "Saturday Gallery Walk",
          dateText: "Sat, Dec 19 · 4:00 PM",
          location: "Chelsea Art District",
          rsvp: "going",
          goingCount: 8,
        },
      },
    ],
  },
];
