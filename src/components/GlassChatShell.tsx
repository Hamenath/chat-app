"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  ChatItem,
  FilterKey,
  HERO_PORTRAIT_URL,
  INITIAL_CALLS,
  INITIAL_CHATS,
  NavTab,
} from "@/data/chats";
import { FloatingNav } from "@/components/FloatingNav";
import { ChatThreadSheet } from "@/components/ChatThreadSheet";

export function GlassChatShell() {
  const shellRef = useRef<HTMLDivElement>(null);
  const tabContentRef = useRef<HTMLDivElement>(null);

  const [chats, setChats] = useState<ChatItem[]>(INITIAL_CHATS);
  const [calls] = useState(INITIAL_CALLS);
  const [activeTab, setActiveTab] = useState<NavTab>("chats");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [glassEnabled, setGlassEnabled] = useState(true);

  const totalUnread = useMemo(
    () => chats.reduce((acc, c) => acc + c.unreadCount, 0),
    [chats]
  );

  const firstUnreadChat = useMemo(
    () => chats.find((c) => c.unreadCount > 0),
    [chats]
  );

  const filteredChats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chats.filter((chat) => {
      if (activeFilter === "unread" && chat.unreadCount === 0) return false;
      if (activeFilter === "favorites" && !chat.isFavorite) return false;
      if (activeFilter === "groups" && !chat.isGroup) return false;
      if (q && !chat.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [chats, activeFilter, searchQuery]);

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId) ?? null,
    [chats, selectedChatId]
  );

  // Initial GSAP Entrance Choreography
  useEffect(() => {
    if (!shellRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.fromTo(
        ".hero-portrait",
        { scale: 1.54, opacity: 0.6 },
        { scale: 1.45, opacity: 1, duration: 0.9, ease: "power2.out" }
      )
        .fromTo(
          ".hero-text",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.08 },
          "-=0.65"
        )
        .fromTo(
          ".search-pill",
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 },
          "-=0.4"
        )
        .fromTo(
          ".filter-pill-item",
          { y: 12, opacity: 0, scale: 0.94 },
          { y: 0, opacity: 1, scale: 1, duration: 0.38, stagger: 0.045 },
          "-=0.35"
        )
        .fromTo(
          ".chat-row-item",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, stagger: 0.055 },
          "-=0.28"
        )
        .fromTo(
          ".nav-item",
          { y: 22, opacity: 0, scale: 0.9 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.45,
            stagger: 0.045,
            ease: "back.out(1.4)",
          },
          "-=0.35"
        );
    }, shellRef);

    return () => ctx.revert();
  }, []);

  // GSAP Tab Switch Transition
  useEffect(() => {
    if (!tabContentRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        tabContentRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.25, ease: "power2.out" }
      );
    }, tabContentRef);
    return () => ctx.revert();
  }, [activeTab]);

  // GSAP Filter Re-Stagger
  const handleFilterChange = (filter: FilterKey) => {
    setActiveFilter(filter);
    requestAnimationFrame(() => {
      gsap.fromTo(
        ".chat-row-item",
        { y: 10, opacity: 0.4 },
        { y: 0, opacity: 1, duration: 0.25, stagger: 0.035, ease: "power2.out" }
      );
    });
  };

  const handleOpenChat = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
    setSelectedChatId(chatId);
  };

  const handleSendMessage = (chatId: string, text: string) => {
    const now = new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId
          ? {
              ...c,
              preview: text,
              time: now,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: "me",
                  text,
                  time: now,
                },
              ],
            }
          : c
      )
    );
  };

  const handleClearAllChats = () => {
    setChats([]);
  };

  const missedCallsCount = calls.filter((c) => c.missed).length;

  return (
    <div className="min-h-dvh w-full flex items-center justify-center sm:py-6 sm:px-4 relative overflow-hidden bg-[#07090C]">
      {/* Subtle Ambient Atmospheric Glow Behind Android Frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-30 left-[15%] w-95 h-95 rounded-full bg-primary/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-35 right-[12%] w-105 h-105 rounded-full bg-indigo-500/10 blur-[140px]"
      />

      {/* Root Mobile Shell (Android Flagship 412 x 915, 9:20 aspect ratio on desktop; full-bleed on mobile) */}
      <div
        ref={shellRef}
        data-glass={glassEnabled ? "on" : "off"}
        className="relative w-full min-h-dvh sm:min-h-0 sm:w-103 sm:h-228.75 shrink-0 mx-auto rounded-none sm:rounded-[38px] bg-background overflow-hidden flex flex-col sm:shadow-[0_28px_80px_rgba(0,0,0,0.75)] sm:ring-1 sm:ring-white/10"
      >
        {/* Scrollable Viewport Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar pb-24 relative">
          {activeTab === "chats" && (
            <div className="relative min-h-full">
              {/* Seamless Hero Portrait Background (top 38%+ fading smoothly behind search bar & pills) */}
              <div className="pointer-events-none absolute top-0 inset-x-0 h-112 overflow-hidden bg-neutral-300 z-0">
                <img
                  src={HERO_PORTRAIT_URL}
                  alt="Editorial portrait header"
                  className="hero-portrait absolute inset-x-0 top-4 w-full h-[calc(100%-16px)] object-cover object-top scale-[1.45] origin-[50%_14%]"
                />
                {/* Seamless Multi-Stop Dark Gradient Scrim Fading into #121212 Behind Search Bar */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-60 bg-linear-to-t from-background from-15% via-background/80 via-55% to-transparent"
                />
              </div>

              {/* Top Hero Header Content */}
              <header className="relative z-10 h-76 w-full flex flex-col justify-between">
                {/* Android Status Bar + Center Punch-Hole Camera */}
                <div className="pt-3 px-6 flex items-center justify-between">
                  <span className="font-label text-[14px] font-medium text-on-white-pill tabular-nums">
                    9:41
                  </span>
                  <div
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-black ring-1 ring-white/15"
                  />
                  <div
                    className="flex items-center gap-1 text-on-white-pill"
                    aria-hidden="true"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      signal_cellular_alt
                    </span>
                    <span className="material-symbols-outlined text-[16px]">
                      wifi
                    </span>
                    <span className="material-symbols-outlined text-[18px]">
                      battery_full
                    </span>
                  </div>
                </div>

                {/* Floating Top Bar Icons (48px circles) */}
                <div className="px-4 flex items-center justify-between mt-1">
                  <button
                    type="button"
                    aria-label="More options"
                    className="liquid-glass w-12 h-12 rounded-full text-on-surface inline-flex items-center justify-center transition-transform active:scale-95 hover:bg-white/15"
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      more_horiz
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Open camera"
                      className="liquid-glass w-12 h-12 rounded-full text-on-surface inline-flex items-center justify-center transition-transform active:scale-95 hover:bg-white/15"
                    >
                      <span className="material-symbols-outlined text-[21px]">
                        photo_camera
                      </span>
                    </button>

                    <button
                      type="button"
                      aria-label="New chat"
                      className="w-12 h-12 rounded-full bg-white-pill text-on-white-pill inline-flex items-center justify-center shadow-lg transition-transform active:scale-95 hover:opacity-90"
                    >
                      <span className="material-symbols-outlined text-[24px]">
                        add
                      </span>
                    </button>
                  </div>
                </div>

                {/* Overlaid Lower-Left Title & Subtitle */}
                <div className="px-4 pb-3 mt-auto">
                  <h1 className="hero-text font-display text-[42px] leading-11.5 tracking-[-0.5px] font-extralight text-on-surface">
                    Chats
                  </h1>
                  <p className="hero-text font-title text-[18px] leading-6 font-normal text-neutral-200 mt-1">
                    {totalUnread > 0 && firstUnreadChat
                      ? `${totalUnread} unread from ${firstUnreadChat.name}`
                      : "All caught up"}
                  </p>
                </div>
              </header>

              {/* Main Content */}
              <main
                ref={tabContentRef}
                className="relative z-10 px-3 flex flex-col gap-3"
              >
                {/* Full-Width Liquid Glass Pill Search Bar */}
                <form
                  role="search"
                  onSubmit={(e) => e.preventDefault()}
                  className="search-pill liquid-glass h-13 w-full rounded-full px-4 flex items-center gap-2 focus-within:border-primary/60 transition-colors"
                >
                  <span
                    className="material-symbols-outlined text-[22px] text-neutral-300 shrink-0"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    id="chat-search-input"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="Ask Meta AI or Search"
                    placeholder="Ask Meta AI or Search"
                    className="w-full bg-transparent border-none p-0 font-body text-[16px] text-on-surface placeholder:opacity-75 focus:ring-0 focus:outline-none"
                  />
                </form>

                {/* Horizontal Filter Pills Row */}
                <div
                  className="flex items-center justify-between gap-1.5"
                  role="group"
                  aria-label="Chat filters"
                >
                  <button
                    type="button"
                    aria-pressed={activeFilter === "all"}
                    onClick={() => handleFilterChange("all")}
                    className={`filter-pill-item h-10 px-3.5 rounded-full font-label text-[14px] inline-flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                      activeFilter === "all"
                        ? "bg-primary text-on-primary font-medium"
                        : "liquid-glass text-on-surface font-normal hover:bg-white/15"
                    }`}
                  >
                    <span>All</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={activeFilter === "unread"}
                    onClick={() => handleFilterChange("unread")}
                    className={`filter-pill-item h-10 px-3.5 rounded-full font-label text-[14px] inline-flex items-center gap-1 shrink-0 transition-all active:scale-95 ${
                      activeFilter === "unread"
                        ? "bg-primary text-on-primary font-medium"
                        : "liquid-glass text-on-surface font-normal hover:bg-white/15"
                    }`}
                  >
                    <span>Unread</span>
                    {totalUnread > 0 && (
                      <span
                        className={`font-medium tabular-nums ${
                          activeFilter === "unread"
                            ? "text-on-primary"
                            : "text-primary"
                        }`}
                      >
                        {totalUnread}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    aria-pressed={activeFilter === "favorites"}
                    onClick={() => handleFilterChange("favorites")}
                    className={`filter-pill-item h-10 px-3.5 rounded-full font-label text-[14px] inline-flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                      activeFilter === "favorites"
                        ? "bg-primary text-on-primary font-medium"
                        : "liquid-glass text-on-surface font-normal hover:bg-white/15"
                    }`}
                  >
                    <span>Favorites</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={activeFilter === "groups"}
                    onClick={() => handleFilterChange("groups")}
                    className={`filter-pill-item h-10 px-3.5 rounded-full font-label text-[14px] inline-flex items-center justify-center shrink-0 transition-all active:scale-95 ${
                      activeFilter === "groups"
                        ? "bg-primary text-on-primary font-medium"
                        : "liquid-glass text-on-surface font-normal hover:bg-white/15"
                    }`}
                  >
                    <span>Groups</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Add filter"
                    className="filter-pill-item liquid-glass w-10 h-10 rounded-full text-on-surface inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 hover:bg-white/15"
                  >
                    <span
                      className="material-symbols-outlined text-[20px]"
                      aria-hidden="true"
                    >
                      add
                    </span>
                  </button>
                </div>

                {/* Chat List */}
                {filteredChats.length > 0 ? (
                  <section
                    className="flex flex-col gap-1.5"
                    aria-label="Conversations"
                  >
                    {filteredChats.map((chat) => {
                      const isUnread = chat.unreadCount > 0;
                      return (
                        <div
                          key={chat.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleOpenChat(chat.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleOpenChat(chat.id);
                            }
                          }}
                          className={`chat-row-item rounded-row min-h-19 px-3 py-2.5 flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer ${
                            isUnread
                              ? "liquid-glass hover:bg-white/15"
                              : "hover:bg-white/5"
                          }`}
                        >
                          <img
                            src={chat.avatar}
                            alt={chat.name}
                            className="w-13 h-13 rounded-full object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="font-title text-[17px] leading-5.5 tracking-[-0.1px] font-medium text-on-surface truncate">
                              {chat.name}
                            </h3>
                            <p
                              className={`font-body text-[14.5px] leading-5 truncate mt-1 ${
                                isUnread
                                  ? "text-on-surface/90"
                                  : "text-neutral-300"
                              }`}
                            >
                              {chat.preview}
                            </p>
                          </div>

                          {isUnread ? (
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="font-label text-[12px] leading-4 text-primary tabular-nums">
                                {chat.time}
                              </span>
                              <span className="w-5 h-5 rounded-full bg-primary text-on-primary font-label text-[12px] font-medium flex items-center justify-center tabular-nums">
                                {chat.unreadCount}
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-col items-end shrink-0 self-start pt-1">
                              <span className="font-label text-[12px] leading-4 text-on-surface-muted tabular-nums">
                                {chat.time}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </section>
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                    <div className="liquid-glass w-16 h-16 rounded-full flex items-center justify-center text-on-surface-muted">
                      <span className="material-symbols-outlined text-[28px]">
                        search
                      </span>
                    </div>
                    <p className="font-title text-[17px] font-medium text-on-surface">
                      No chats found
                    </p>
                    <p className="font-body text-[15px] text-on-surface-muted">
                      Try a different name or filter.
                    </p>
                  </div>
                )}
              </main>
            </div>
          )}

          {/* Secondary Tabs (Calls / Communities / Settings / Profile) */}
          {activeTab !== "chats" && (
            <div ref={tabContentRef} className="flex flex-col min-h-full">
              {/* Android Status Bar + Center Punch-Hole Camera */}
              <div className="pt-3 px-6 flex items-center justify-between">
                <span className="font-label text-[14px] font-medium text-on-surface tabular-nums">
                  9:41
                </span>
                <div
                  aria-hidden="true"
                  className="w-3.5 h-3.5 rounded-full bg-black ring-1 ring-white/15"
                />
                <div
                  className="flex items-center gap-1 text-on-surface"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    signal_cellular_alt
                  </span>
                  <span className="material-symbols-outlined text-[16px]">
                    wifi
                  </span>
                  <span className="material-symbols-outlined text-[18px]">
                    battery_full
                  </span>
                </div>
              </div>

              {activeTab === "calls" && (
                <div className="px-4 pt-6 flex flex-col gap-4">
                  <h1 className="font-display text-[38px] font-extralight text-on-surface">
                    Calls
                  </h1>
                  <p className="text-[12px] font-semibold tracking-[1px] uppercase text-on-surface-muted">
                    Recent
                  </p>
                  <div className="flex flex-col gap-2">
                    {calls.map((call) => (
                      <div
                        key={call.id}
                        className="liquid-glass rounded-row px-3.5 py-3 flex items-center gap-3"
                      >
                        <img
                          src={call.avatar}
                          alt={call.name}
                          className="w-12 h-12 rounded-full object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <h3
                            className={`text-[16px] font-medium truncate ${
                              call.missed
                                ? "text-danger"
                                : "text-on-surface"
                            }`}
                          >
                            {call.name}
                          </h3>
                          <p className="text-[13px] text-on-surface-muted flex items-center gap-1 mt-0.5">
                            <span className="material-symbols-outlined text-[15px]">
                              {call.missed
                                ? "call_missed"
                                : call.direction === "outgoing"
                                  ? "call_made"
                                  : "call_received"}
                            </span>
                            <span>
                              {call.missed ? "Missed" : call.direction}{" "}
                              {call.type}
                            </span>
                          </p>
                        </div>
                        <span className="text-[12px] text-on-surface-muted tabular-nums">
                          {call.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "communities" && (
                <div className="px-4 pt-6 flex flex-col gap-4">
                  <h1 className="font-display text-[38px] font-extralight text-on-surface">
                    Communities
                  </h1>
                  <div className="liquid-glass rounded-[24px] p-4 flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-[26px]">
                          groups
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[17px] font-medium text-on-surface">
                          Design & Art Collective
                        </h3>
                        <p className="text-[13px] text-on-surface-muted">
                          2 active groups · NY Trip, Art Club
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "settings" && (
                <div className="px-4 pt-6 flex flex-col gap-4">
                  <h1 className="font-display text-[38px] font-extralight text-on-surface">
                    Settings
                  </h1>
                  <div className="liquid-glass rounded-[24px] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[16px] font-medium text-on-surface">
                        Glass blur effect
                      </p>
                      <p className="text-[13px] text-on-surface-muted">
                        Liquid refraction &amp; frosted backdrop
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={glassEnabled}
                      onClick={() => setGlassEnabled((v) => !v)}
                      className={`w-12 h-7 rounded-full p-1 transition-colors ${
                        glassEnabled ? "bg-primary" : "bg-white/20"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                          glassEnabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-[12px] font-semibold tracking-[1px] uppercase text-on-surface-muted mt-2">
                    Account
                  </p>
                  <button
                    type="button"
                    onClick={handleClearAllChats}
                    className="liquid-glass rounded-row px-4 py-3.5 text-left text-danger font-medium text-[15px] hover:bg-white/10 transition-colors"
                  >
                    Clear all chats
                  </button>
                </div>
              )}

              {activeTab === "profile" && (
                <div className="px-4 pt-8 flex flex-col items-center gap-4 text-center">
                  <img
                    src={HERO_PORTRAIT_URL}
                    alt="Profile"
                    className="w-30 h-30 rounded-full object-cover object-top ring-2 ring-white/20"
                  />
                  <div>
                    <h1 className="font-display text-[28px] font-light text-on-surface">
                      Elena Vance
                    </h1>
                    <p className="text-[14px] text-primary mt-0.5">
                      Available · Liquid Glass Edition
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating 5-Item Bottom Navigation */}
        <FloatingNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          missedCallsCount={missedCallsCount}
        />

        {/* Slide-in Conversation Thread */}
        <ChatThreadSheet
          chat={selectedChat}
          onClose={() => setSelectedChatId(null)}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}
