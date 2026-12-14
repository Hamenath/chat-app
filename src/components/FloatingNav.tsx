"use client";

import React from "react";
import { NavTab } from "@/data/chats";

interface FloatingNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  missedCallsCount: number;
}

export function FloatingNav({
  activeTab,
  onSelectTab,
  missedCallsCount,
}: FloatingNavProps) {
  const isChatsActive = activeTab === "chats";

  return (
    <>
      {/* Smooth Dark Gradient Fade into Bottom Navigation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-32 bg-linear-to-t from-background/95 via-background/70 to-transparent z-20"
      />

      {/* 5 Separate Floating Bottom Navigation Elements */}
      <nav
        aria-label="Main navigation"
        className="nav-dock absolute bottom-6 inset-x-3 flex items-center justify-between gap-2 z-30 pointer-events-none"
      >
        {/* 1st: Calls */}
        <button
          type="button"
          onClick={() => onSelectTab("calls")}
          aria-label={`Calls, ${missedCallsCount} missed`}
          aria-current={activeTab === "calls" ? "page" : undefined}
          className={`nav-item pointer-events-auto relative h-13 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
            activeTab === "calls"
              ? "px-5 bg-white-pill text-on-white-pill font-bold shadow-lg gap-2"
              : "w-13 liquid-glass-float text-on-surface hover:bg-white/15"
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 280" }}
          >
            call
          </span>
          {activeTab === "calls" && <span className="text-[14px]">Calls</span>}
          {missedCallsCount > 0 && activeTab !== "calls" && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-on-primary font-label text-[12px] font-semibold flex items-center justify-center tabular-nums shadow-md">
              {missedCallsCount}
            </span>
          )}
        </button>

        {/* 2nd: Communities */}
        <button
          type="button"
          onClick={() => onSelectTab("communities")}
          aria-label="Communities"
          aria-current={activeTab === "communities" ? "page" : undefined}
          className={`nav-item pointer-events-auto h-13 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
            activeTab === "communities"
              ? "px-4 bg-white-pill text-on-white-pill font-bold shadow-lg gap-1.5"
              : "w-13 liquid-glass-float text-on-surface hover:bg-white/15"
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 280" }}
          >
            groups
          </span>
          {activeTab === "communities" && (
            <span className="text-[13px]">Groups</span>
          )}
        </button>

        {/* 3rd (Center): Wide Solid White Pill Button for Chats */}
        <button
          type="button"
          onClick={() => onSelectTab("chats")}
          aria-label="Chats"
          aria-current={isChatsActive ? "page" : undefined}
          className={`nav-item pointer-events-auto h-13 rounded-full inline-flex items-center justify-center transition-all duration-200 active:scale-95 ${
            isChatsActive
              ? "px-7 bg-white-pill text-on-white-pill font-label text-[14px] font-bold gap-2 shadow-lg"
              : "w-13 liquid-glass-float text-on-surface hover:bg-white/15"
          }`}
        >
          <span
            className="material-symbols-outlined text-[20px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 400" }}
            aria-hidden="true"
          >
            sms
          </span>
          {isChatsActive && <span>Chats</span>}
        </button>

        {/* 4th: Settings */}
        <button
          type="button"
          onClick={() => onSelectTab("settings")}
          aria-label="Settings"
          aria-current={activeTab === "settings" ? "page" : undefined}
          className={`nav-item pointer-events-auto h-13 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
            activeTab === "settings"
              ? "px-4 bg-white-pill text-on-white-pill font-bold shadow-lg gap-1.5"
              : "w-13 liquid-glass-float text-on-surface hover:bg-white/15"
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 280" }}
          >
            settings
          </span>
          {activeTab === "settings" && (
            <span className="text-[13px]">Settings</span>
          )}
        </button>

        {/* 5th: Profile */}
        <button
          type="button"
          onClick={() => onSelectTab("profile")}
          aria-label="Profile"
          aria-current={activeTab === "profile" ? "page" : undefined}
          className={`nav-item pointer-events-auto h-13 rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
            activeTab === "profile"
              ? "px-4 bg-white-pill text-on-white-pill font-bold shadow-lg gap-1.5"
              : "w-13 liquid-glass-float text-on-surface hover:bg-white/15"
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: "'FILL' 0, 'wght' 280" }}
          >
            person
          </span>
          {activeTab === "profile" && (
            <span className="text-[13px]">Profile</span>
          )}
        </button>
      </nav>

      {/* White iOS Home Indicator Bar (134px x 5px) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 w-33.5 h-1.25 rounded-full bg-white/90 z-30"
      />
    </>
  );
}
