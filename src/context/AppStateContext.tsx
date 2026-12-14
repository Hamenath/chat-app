import React, { createContext, useContext, useState } from "react";
import {
  ChatItem,
  DisappearingTimer,
  HERO_PORTRAIT_URL,
  INITIAL_CHATS,
  MessageItem,
} from "../data/chats";
import { CallItem, INITIAL_CALLS } from "../data/calls";
import {
  ChannelItem,
  CommunityItem,
  INITIAL_CHANNELS,
  INITIAL_COMMUNITIES,
  INITIAL_STATUSES,
  StatusStory,
} from "../data/updates";

export interface ActiveCallState {
  name: string;
  avatar: string;
  type: "voice" | "video";
  minimized: boolean;
}

interface AppStateContextValue {
  chats: ChatItem[];
  calls: CallItem[];
  statuses: StatusStory[];
  channels: ChannelItem[];
  communities: CommunityItem[];
  glassEnabled: boolean;
  setGlassEnabled: (v: boolean) => void;
  strictSecurityMode: boolean;
  setStrictSecurityMode: (v: boolean) => void;
  myUsername: string;
  setMyUsername: (u: string) => void;
  secretCode: string;
  coverUri: string | null;
  setCoverUri: (uri: string | null) => void;
  activeCall: ActiveCallState | null;
  startCall: (name: string, avatar: string, type: "voice" | "video") => void;
  toggleCallMinimize: () => void;
  endCall: () => void;
  groupVoiceChatName: string | null;
  setGroupVoiceChatName: (name: string | null) => void;
  openChat: (chatId: string) => void;
  sendMessage: (chatId: string, msg: Omit<MessageItem, "id" | "time" | "createdAt">) => void;
  toggleChatPin: (chatId: string) => void;
  toggleChatUnread: (chatId: string) => void;
  toggleChatArchive: (chatId: string) => void;
  toggleChatMute: (chatId: string) => void;
  toggleChatLock: (chatId: string) => void;
  setDisappearingTimer: (chatId: string, timer: DisappearingTimer) => void;
  reactToMessage: (chatId: string, messageId: string, emoji: string) => void;
  toggleStarMessage: (chatId: string, messageId: string) => void;
  togglePinMessage: (chatId: string, messageId: string) => void;
  editMessage: (chatId: string, messageId: string, newText: string) => void;
  deleteMessage: (chatId: string, messageId: string, forEveryone: boolean) => void;
  votePoll: (chatId: string, messageId: string, optionId: string) => void;
  markViewOnceOpened: (chatId: string, messageId: string) => void;
  rsvpEvent: (chatId: string, messageId: string, rsvp: "going" | "maybe") => void;
  markAllRead: () => void;
  deleteChat: (chatId: string) => void;
  clearAllChats: () => void;
  markStatusViewed: (statusId: string) => void;
  reactToStatus: (statusId: string, emoji: string) => void;
  createStatus: (text: string, bgColor: string, imageUri?: string) => void;
  toggleFollowChannel: (channelId: string) => void;
  reactToChannel: (channelId: string, emoji: string) => void;
  toggleCommunityExpand: (communityId: string) => void;
  rsvpCommunityEvent: (communityId: string, rsvp: "going" | "maybe") => void;
  createCallLink: () => string;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [chats, setChats] = useState<ChatItem[]>(INITIAL_CHATS);
  const [calls] = useState<CallItem[]>(INITIAL_CALLS);
  const [statuses, setStatuses] = useState<StatusStory[]>(INITIAL_STATUSES);
  const [channels, setChannels] = useState<ChannelItem[]>(INITIAL_CHANNELS);
  const [communities, setCommunities] =
    useState<CommunityItem[]>(INITIAL_COMMUNITIES);
  const [glassEnabled, setGlassEnabled] = useState(true);
  const [strictSecurityMode, setStrictSecurityMode] = useState(false);
  const [myUsername, setMyUsername] = useState("@elena_vance");
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<ActiveCallState | null>(null);
  const [groupVoiceChatName, setGroupVoiceChatName] = useState<string | null>(
    null
  );

  const secretCode = "1234";

  const startCall = (name: string, avatar: string, type: "voice" | "video") => {
    setActiveCall({ name, avatar, type, minimized: false });
  };

  const toggleCallMinimize = () => {
    setActiveCall((prev) =>
      prev ? { ...prev, minimized: !prev.minimized } : null
    );
  };

  const endCall = () => setActiveCall(null);

  const openChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const sendMessage = (
    chatId: string,
    msg: Omit<MessageItem, "id" | "time" | "createdAt">
  ) => {
    const now = new Date();
    const time = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    const newMsg: MessageItem = {
      ...msg,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time,
      createdAt: now.getTime(),
      status: msg.sender === "me" ? "read" : undefined,
    };
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              preview: msg.text,
              time,
              messages: [...c.messages, newMsg],
            }
          : c
      )
    );
  };

  const toggleChatPin = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isPinned: !c.isPinned } : c))
    );
  };

  const toggleChatUnread = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? { ...c, unreadCount: c.unreadCount > 0 ? 0 : 1 }
          : c
      )
    );
  };

  const toggleChatArchive = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, isArchived: !c.isArchived } : c
      )
    );
  };

  const toggleChatMute = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isMuted: !c.isMuted } : c))
    );
  };

  const toggleChatLock = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, isLocked: !c.isLocked } : c))
    );
  };

  const setDisappearingTimer = (chatId: string, timer: DisappearingTimer) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, disappearingTimer: timer } : c
      )
    );
  };

  const reactToMessage = (
    chatId: string,
    messageId: string,
    emoji: string
  ) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== messageId) return m;
                const current = m.reactions ?? [];
                const exists = current.includes(emoji);
                return {
                  ...m,
                  reactions: exists
                    ? current.filter((e) => e !== emoji)
                    : [...current, emoji],
                };
              }),
            }
          : c
      )
    );
  };

  const toggleStarMessage = (chatId: string, messageId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, starred: !m.starred } : m
              ),
            }
          : c
      )
    );
  };

  const togglePinMessage = (chatId: string, messageId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, pinned: !m.pinned } : m
              ),
            }
          : c
      )
    );
  };

  const editMessage = (
    chatId: string,
    messageId: string,
    newText: string
  ) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, text: newText, edited: true } : m
              ),
            }
          : c
      )
    );
  };

  const deleteMessage = (
    chatId: string,
    messageId: string,
    forEveryone: boolean
  ) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: forEveryone
                ? c.messages.map((m) =>
                    m.id === messageId
                      ? {
                          ...m,
                          text: "This message was deleted",
                          deletedForEveryone: true,
                          reactions: [],
                        }
                      : m
                  )
                : c.messages.filter((m) => m.id !== messageId),
            }
          : c
      )
    );
  };

  const votePoll = (chatId: string, messageId: string, optionId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== messageId || !m.pollOptions) return m;
                return {
                  ...m,
                  pollOptions: m.pollOptions.map((opt) => {
                    if (opt.id === optionId) {
                      const nextVoted = !opt.votedByMe;
                      return {
                        ...opt,
                        votedByMe: nextVoted,
                        votes: nextVoted
                          ? opt.votes + 1
                          : Math.max(0, opt.votes - 1),
                      };
                    }
                    return opt;
                  }),
                };
              }),
            }
          : c
      )
    );
  };

  const markViewOnceOpened = (chatId: string, messageId: string) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, viewOnceOpened: true } : m
              ),
            }
          : c
      )
    );
  };

  const rsvpEvent = (
    chatId: string,
    messageId: string,
    rsvp: "going" | "maybe"
  ) => {
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              messages: c.messages.map((m) => {
                if (m.id !== messageId || !m.eventData) return m;
                const wasGoing = m.eventData.rsvp === "going";
                const nowGoing = rsvp === "going";
                const delta = nowGoing && !wasGoing ? 1 : !nowGoing && wasGoing ? -1 : 0;
                return {
                  ...m,
                  eventData: {
                    ...m.eventData,
                    rsvp,
                    goingCount: Math.max(0, m.eventData.goingCount + delta),
                  },
                };
              }),
            }
          : c
      )
    );
  };

  const markAllRead = () => {
    setChats((prev) => prev.map((c) => ({ ...c, unreadCount: 0 })));
  };

  const deleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));
  };

  const clearAllChats = () => {
    setChats([]);
  };

  const markStatusViewed = (statusId: string) => {
    setStatuses((prev) =>
      prev.map((s) => (s.id === statusId ? { ...s, viewed: true } : s))
    );
  };

  const reactToStatus = (statusId: string, emoji: string) => {
    setStatuses((prev) =>
      prev.map((s) =>
        s.id === statusId
          ? { ...s, reactions: [...s.reactions, emoji] }
          : s
      )
    );
  };

  const createStatus = (text: string, bgColor: string, imageUri?: string) => {
    const newStatus: StatusStory = {
      id: `st-${Date.now()}`,
      userName: "My Status",
      avatar: coverUri ?? HERO_PORTRAIT_URL,
      time: "Just now",
      viewed: false,
      kind: imageUri ? "image" : "text",
      text,
      bgColor,
      imageUri,
      reactions: [],
    };
    setStatuses((prev) => [newStatus, ...prev]);
  };

  const toggleFollowChannel = (channelId: string) => {
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id === channelId ? { ...ch, following: !ch.following } : ch
      )
    );
  };

  const reactToChannel = (channelId: string, emoji: string) => {
    setChannels((prev) =>
      prev.map((ch) => {
        if (ch.id !== channelId) return ch;
        return {
          ...ch,
          reactions: ch.reactions.map((r) =>
            r.emoji === emoji
              ? {
                  ...r,
                  reacted: !r.reacted,
                  count: r.reacted ? r.count - 1 : r.count + 1,
                }
              : r
          ),
        };
      })
    );
  };

  const toggleCommunityExpand = (communityId: string) => {
    setCommunities((prev) =>
      prev.map((com) =>
        com.id === communityId ? { ...com, expanded: !com.expanded } : com
      )
    );
  };

  const rsvpCommunityEvent = (
    communityId: string,
    rsvp: "going" | "maybe"
  ) => {
    setCommunities((prev) =>
      prev.map((com) => {
        if (com.id !== communityId) return com;
        const wasGoing = com.upcomingEvent.rsvp === "going";
        const nowGoing = rsvp === "going";
        const delta = nowGoing && !wasGoing ? 1 : !nowGoing && wasGoing ? -1 : 0;
        return {
          ...com,
          upcomingEvent: {
            ...com.upcomingEvent,
            rsvp,
            goingCount: Math.max(0, com.upcomingEvent.goingCount + delta),
          },
        };
      })
    );
  };

  const createCallLink = () => {
    return `https://call.glasschat.app/${Math.random().toString(36).slice(2, 10)}`;
  };

  return (
    <AppStateContext.Provider
      value={{
        chats,
        calls,
        statuses,
        channels,
        communities,
        glassEnabled,
        setGlassEnabled,
        strictSecurityMode,
        setStrictSecurityMode,
        myUsername,
        setMyUsername,
        secretCode,
        coverUri,
        setCoverUri,
        activeCall,
        startCall,
        toggleCallMinimize,
        endCall,
        groupVoiceChatName,
        setGroupVoiceChatName,
        openChat,
        sendMessage,
        toggleChatPin,
        toggleChatUnread,
        toggleChatArchive,
        toggleChatMute,
        toggleChatLock,
        setDisappearingTimer,
        reactToMessage,
        toggleStarMessage,
        togglePinMessage,
        editMessage,
        deleteMessage,
        votePoll,
        markViewOnceOpened,
        rsvpEvent,
        markAllRead,
        deleteChat,
        clearAllChats,
        markStatusViewed,
        reactToStatus,
        createStatus,
        toggleFollowChannel,
        reactToChannel,
        toggleCommunityExpand,
        rsvpCommunityEvent,
        createCallLink,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}
