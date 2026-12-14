"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChatItem } from "@/data/chats";

interface ChatThreadSheetProps {
  chat: ChatItem | null;
  onClose: () => void;
  onSendMessage: (chatId: string, text: string) => void;
}

export function ChatThreadSheet({
  chat,
  onClose,
  onSendMessage,
}: ChatThreadSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const prevCountRef = useRef(0);

  useEffect(() => {
    if (!chat || !sheetRef.current) return;
    prevCountRef.current = chat.messages.length;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        sheetRef.current,
        { x: "100%", opacity: 0.9 },
        { x: "0%", opacity: 1, duration: 0.3, ease: "power3.out" }
      );
      gsap.fromTo(
        ".thread-bubble",
        { y: 14, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.28,
          stagger: 0.04,
          delay: 0.08,
          ease: "power2.out",
        }
      );
    }, sheetRef);

    return () => ctx.revert();
  }, [chat?.id]);

  useEffect(() => {
    if (!chat) return;
    if (chat.messages.length > prevCountRef.current) {
      const bubbles = sheetRef.current?.querySelectorAll(".thread-bubble");
      const last = bubbles?.[bubbles.length - 1];
      if (last) {
        gsap.fromTo(
          last,
          { y: 12, scale: 0.88, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.26, ease: "back.out(1.5)" }
        );
      }
      prevCountRef.current = chat.messages.length;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat, chat?.messages.length]);

  if (!chat) return null;

  const handleClose = () => {
    if (!sheetRef.current) {
      onClose();
      return;
    }
    gsap.to(sheetRef.current, {
      x: "100%",
      opacity: 0.85,
      duration: 0.24,
      ease: "power2.in",
      onComplete: onClose,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(chat.id, trimmed);
    setDraft("");
  };

  return (
    <div
      ref={sheetRef}
      role="dialog"
      aria-label={`Conversation with ${chat.name}`}
      className="absolute inset-0 z-40 bg-background flex flex-col overflow-hidden rounded-none sm:rounded-[38px]"
    >
      {/* Subtle Ambient Blobs behind Conversation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 w-64 h-64 rounded-full bg-primary/15 blur-[80px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 -left-20 w-72 h-72 rounded-full bg-primary-deep/20 blur-[90px]"
      />

      {/* Android Status Bar + Center Punch-Hole Camera */}
      <div className="relative z-20 pt-3 px-6 flex items-center justify-between">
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
          <span className="material-symbols-outlined text-[16px]">wifi</span>
          <span className="material-symbols-outlined text-[18px]">
            battery_full
          </span>
        </div>
      </div>

      {/* Floating Glass Chat Header */}
      <header className="relative z-20 mx-3 mt-2 px-3 py-2.5 rounded-card liquid-glass flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Back to chats"
            className="w-10 h-10 rounded-full hover:bg-white/10 inline-flex items-center justify-center text-on-surface transition-transform active:scale-90 shrink-0"
          >
            <span className="material-symbols-outlined text-[22px]">
              arrow_back
            </span>
          </button>

          <div className="relative shrink-0">
            <img
              src={chat.avatar}
              alt={chat.name}
              className="w-10 h-10 rounded-full object-cover"
            />
            {chat.online && (
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-[#121212]" />
            )}
          </div>

          <div className="min-w-0">
            <h2 className="font-title text-[16px] font-semibold text-on-surface truncate">
              {chat.name}
            </h2>
            <p className="text-[12px] text-primary/90 truncate">
              {chat.online
                ? "online"
                : chat.isGroup
                  ? "group conversation"
                  : "last seen recently"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Video call"
            className="w-10 h-10 rounded-full hover:bg-white/10 inline-flex items-center justify-center text-on-surface transition-transform active:scale-90"
          >
            <span className="material-symbols-outlined text-[21px]">
              videocam
            </span>
          </button>
          <button
            type="button"
            aria-label="Voice call"
            className="w-10 h-10 rounded-full hover:bg-white/10 inline-flex items-center justify-center text-on-surface transition-transform active:scale-90"
          >
            <span className="material-symbols-outlined text-[20px]">call</span>
          </button>
        </div>
      </header>

      {/* Messages Area */}
      <div className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-4 py-4 flex flex-col gap-2.5">
        <div className="self-center px-3 py-1 rounded-full liquid-glass text-[11px] font-semibold tracking-wider uppercase text-on-surface-muted mb-1">
          Today
        </div>

        {chat.messages.map((msg) => {
          const isMe = msg.sender === "me";
          return (
            <div
              key={msg.id}
              className={`thread-bubble max-w-[80%] px-3.5 py-2.5 flex flex-col gap-1 ${
                isMe
                  ? "self-end sent-bubble-gradient rounded-row rounded-br-md text-white"
                  : "self-start liquid-glass-bubble rounded-row rounded-bl-md text-on-surface"
              }`}
            >
              <p className="text-[15px] leading-5">{msg.text}</p>
              <span
                className={`text-[11px] tabular-nums self-end ${
                  isMe ? "text-white/80" : "text-on-surface-muted"
                }`}
              >
                {msg.time}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Liquid Glass Message Composer */}
      <form
        onSubmit={handleSubmit}
        className="relative z-20 px-3 pb-7 pt-2 flex items-center gap-2"
      >
        <div className="flex-1 h-12.5 rounded-full liquid-glass-float px-4 flex items-center gap-2 focus-within:border-primary/60">
          <button
            type="button"
            aria-label="Add attachment"
            className="text-on-surface-muted hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-[22px]">add</span>
          </button>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message..."
            className="w-full bg-transparent border-none p-0 text-[15px] text-on-surface placeholder:opacity-75 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          aria-label="Send message"
          className="w-12.5 h-12.5 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shadow-lg transition-transform active:scale-90 hover:brightness-110 shrink-0"
        >
          <span className="material-symbols-outlined text-[22px]">
            {draft.trim() ? "send" : "mic"}
          </span>
        </button>
      </form>

      {/* Android Gesture Navigation Pill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-24 h-1 rounded-full bg-white/75 z-30"
      />
    </div>
  );
}
