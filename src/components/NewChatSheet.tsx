"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChatItem } from "@/data/chats";

interface NewChatSheetProps {
  open: boolean;
  chats: ChatItem[];
  onClose: () => void;
  onSelectChat: (chatId: string) => void;
}

export function NewChatSheet({
  open,
  chats,
  onClose,
  onSelectChat,
}: NewChatSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !sheetRef.current) return;
    gsap.fromTo(
      sheetRef.current,
      { y: "100%", opacity: 0.9 },
      { y: "0%", opacity: 1, duration: 0.28, ease: "power3.out" }
    );
  }, [open]);

  if (!open) return null;

  const handleClose = () => {
    if (!sheetRef.current) {
      onClose();
      return;
    }
    gsap.to(sheetRef.current, {
      y: "100%",
      opacity: 0.85,
      duration: 0.22,
      ease: "power2.in",
      onComplete: onClose,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 mx-auto w-full max-w-[480px] flex flex-col justify-end bg-black/55 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-label="New chat"
        onClick={(e) => e.stopPropagation()}
        className="liquid-glass-float rounded-t-[28px] bg-background/95 px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+24px)] max-h-[75dvh] flex flex-col gap-3"
      >
        <div className="w-10 h-1 rounded-full bg-white/25 self-center mb-1" />

        <div className="flex items-center justify-between">
          <h2 className="font-title text-[20px] font-semibold text-on-surface">
            New Chat
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close new chat sheet"
            className="liquid-glass w-9 h-9 rounded-full flex items-center justify-center text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-1.5 overflow-y-auto no-scrollbar">
          {chats.map((chat) => (
            <button
              key={chat.id}
              type="button"
              onClick={() => {
                onSelectChat(chat.id);
                onClose();
              }}
              className="rounded-row px-3 py-2.5 flex items-center gap-3 hover:bg-white/10 transition-colors text-left"
            >
              <img
                src={chat.avatar}
                alt={chat.name}
                className="w-11 h-11 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="font-title text-[16px] font-medium text-on-surface truncate">
                  {chat.name}
                </p>
                <p className="text-[13px] text-on-surface-muted truncate">
                  {chat.isGroup ? "Group conversation" : "Tap to message"}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
