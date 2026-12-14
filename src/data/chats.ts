export type FilterKey = "all" | "unread" | "favorites" | "groups";
export type NavTab = "calls" | "communities" | "chats" | "settings" | "profile";

export interface MessageItem {
  id: string;
  sender: "them" | "me";
  text: string;
  time: string;
}

export interface ChatItem {
  id: string;
  name: string;
  preview: string;
  time: string;
  unreadCount: number;
  isFavorite: boolean;
  isGroup: boolean;
  online?: boolean;
  avatar: string;
  messages: MessageItem[];
}

export interface CallItem {
  id: string;
  name: string;
  avatar: string;
  time: string;
  missed: boolean;
  direction: "incoming" | "outgoing";
  type: "voice" | "video";
}

export const HERO_PORTRAIT_URL =
  "https://lh3.googleusercontent.com/aida/ALJJyrAl7mX6xCExUzHCnqZqgkMbJ92cYvPiC-zLCGk9ZdqrvGYK311bZtKQbyKHblc89kJYBLAJxtYwVGWgDyg8pz7WS1kk_bimoxPy3py_G-hn8NNLyn2h-gGSJkzJn4oonUO1VhAYawjti9Jtp0jC8pa5eiiABPRhpG2y47s7UYhkxn5bVXpC9qdfk7jPB_kvz3yLfBTHAFuvu-maSQy1huBUrutRwoP320hprVyk460wniXFAz2t9RYtzjGU2pNNncugvw";

export const INITIAL_CHATS: ChatItem[] = [
  {
    id: "mahsa-nasiri",
    name: "Mahsa Nasiri",
    preview: "How's yesterday meetup?",
    time: "12:27 PM",
    unreadCount: 1,
    isFavorite: true,
    isGroup: false,
    online: true,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDX_EIQWNYby_ckIYeCnGZrp-5ZJ3bcVCGf8n9fSL4UT_OX5Wd4G9OoEXodN2eHGP_2xnD5JYAeD2XLFcIdVwjpm4XZJ_grTy_w2I5BmVK3bZVRUMsPnVIGHMIoBMCLy_hjC3xbuUzGKe9erg100tiDIQr0_wrF4udS604WBWovrB4_6nLf0OOBO18NeqlsEfvw2Y6ByX4tGhMsczMCKAZRhTIbpOUkZLmOJkI2_LEFLYEWHQ-I9g",
    messages: [
      {
        id: "m1",
        sender: "me",
        text: "Just got back from the studio, finally catching my breath.",
        time: "12:18 PM",
      },
      {
        id: "m2",
        sender: "them",
        text: "Nice! Everyone stayed way later than planned too.",
        time: "12:24 PM",
      },
      {
        id: "m3",
        sender: "them",
        text: "How's yesterday meetup?",
        time: "12:27 PM",
      },
    ],
  },
  {
    id: "biggie-buddy",
    name: "Biggie Buddy",
    preview: "leaning in curiously What was it about the...",
    time: "12:13 PM",
    unreadCount: 0,
    isFavorite: true,
    isGroup: false,
    online: true,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDN2_4mgLnibMH7ZZ7Jebduls7Gy3w-wGvIiClWP0scUMhs7G71Vtgmn7JMaRE4ORUcvBBZQwQxrUFc4rtLIylYtZ30J9JRsIJrQSSiyU0GUuD_Vb_hZI7QLlLatkLAiPEHK99-8rz_kiq4LDBHbWn4aOL5RgjDUDN6Cf1998eF7efRoJrmuhhJpcQJh1PL-3gFKnBkHFb9vuI6hEjXK2ZxPTOV3DHCWzUVVa_A5Pa9CTTFNcTIvOGN",
    messages: [
      {
        id: "b1",
        sender: "me",
        text: "Wait until you hear the pitch from yesterday.",
        time: "12:08 PM",
      },
      {
        id: "b2",
        sender: "them",
        text: "leaning in curiously What was it about the prototype?",
        time: "12:13 PM",
      },
    ],
  },
  {
    id: "bestie",
    name: "Bestie!",
    preview: "Spill the tea, what happened?!",
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: true,
    isGroup: false,
    online: false,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCkrjiFMTj6J9paCxFmtGtvKpndkPLQEbrxvt2O_3qdtcOmF-Rw2TsYnK7T1DroMIjUa-0wSOtnh64I-Vp2G5EEib2jfK7_d1RJQHKobZ6V1LSk3cOeBhxI7dDXNPvG7JlvFeOKCEBjOCafTACpRWQMVFp-ir-kbonRPNTrtaYEE2zQgFQk7LPFtjeksf05FjPVP98aV7IU2m4Fd_QEJi5B6DWh4wdEmFeWvyZ5lHYExL29WzrUOTs5",
    messages: [
      {
        id: "be1",
        sender: "them",
        text: "Spill the tea, what happened?!",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "ny-trip",
    name: "NY Trip",
    preview: "You turned on admin approval to join this...",
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: false,
    isGroup: true,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCi19EhARhr96pQQLK0vQDRO4XTKa0f9damv57F9uOC6F5viMy3aYdXdzyOqHRPKCvItQpHhd1DSd1SVxZVRzDUFc1zezAuB7GAQrpdaJ1ZICdCPGIoL6uUqcoJDbht4L4NYqSew-IN_HGiNUaGkwIW4bXLmT3psPGI-EnAYuzT45HFvoU955_w7bdpKUv2_hsdTmgecRMPdESwAMFfi4giaubMqsBdxSXcqGNluZYIgFLsa5_10tHE",
    messages: [
      {
        id: "ny1",
        sender: "them",
        text: "Flight options for Friday morning are looking solid.",
        time: "Yesterday",
      },
      {
        id: "ny2",
        sender: "me",
        text: "You turned on admin approval to join this group.",
        time: "Yesterday",
      },
    ],
  },
  {
    id: "art-club",
    name: "Art Club",
    preview: 'You created group "Art Club"',
    time: "Yesterday",
    unreadCount: 0,
    isFavorite: false,
    isGroup: true,
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrByi0_Wa5_QnTMG3h3RYwY7YyNf-HfTa1jN-dqm06JDx_rJHwgxbW_qDcKFVd6sHk7FGLBuduT5aRlO5g3IhxEUORcfhxDbBG8V72gWESDWRVYB2_OlmweMErmdnm6J6itciOiut1j7yMjdo-bQBxjxqAf0RIu2rEK7wTZr1Nyq9Qymn1EeLnWllwyIlK5rliRNHqGwMZtSNsB8UU3RjhmJ7oD9VHwDQW_h3mL5EC9UZTEoKZkFLklT_yo",
    messages: [
      {
        id: "ac1",
        sender: "me",
        text: 'You created group "Art Club"',
        time: "Yesterday",
      },
    ],
  },
];

export const INITIAL_CALLS: CallItem[] = [
  {
    id: "c1",
    name: "Mahsa Nasiri",
    avatar: INITIAL_CHATS[0].avatar,
    time: "12:04 PM",
    missed: true,
    direction: "incoming",
    type: "video",
  },
  {
    id: "c2",
    name: "Bestie!",
    avatar: INITIAL_CHATS[2].avatar,
    time: "Yesterday",
    missed: true,
    direction: "incoming",
    type: "voice",
  },
  {
    id: "c3",
    name: "Biggie Buddy",
    avatar: INITIAL_CHATS[1].avatar,
    time: "Mon 6:45 PM",
    missed: false,
    direction: "outgoing",
    type: "voice",
  },
];
