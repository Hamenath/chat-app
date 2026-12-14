"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface ActiveCallTarget {
  name: string;
  avatar: string;
  type: "voice" | "video";
}

interface ActiveCallOverlayProps {
  call: ActiveCallTarget | null;
  onEndCall: () => void;
}

export function ActiveCallOverlay({ call, onEndCall }: ActiveCallOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [videoOn, setVideoOn] = useState(false);

  useEffect(() => {
    if (!call) return;
    setSeconds(0);
    setMuted(false);
    setSpeaker(false);
    setVideoOn(call.type === "video");

    const timer = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    if (overlayRef.current) {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.28, ease: "power3.out" }
      );
    }

    return () => clearInterval(timer);
  }, [call]);

  if (!call) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-label={`Active ${call.type} call with ${call.name}`}
      className="fixed inset-0 z-50 mx-auto w-full max-w-[480px] flex flex-col justify-between bg-linear-to-b from-[#1B3A5C] to-[#0C1420] px-6 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+32px)]"
    >
      {/* Top Status */}
      <div className="flex flex-col items-center gap-1 text-center mt-8">
        <span className="text-[12px] font-semibold tracking-[1px] uppercase text-white/70">
          {call.type === "video" ? "End-to-end encrypted video" : "End-to-end encrypted"}
        </span>
        <h2 className="font-display text-[30px] font-light text-white mt-2">
          {call.name}
        </h2>
        <p className="text-[16px] text-primary tabular-nums mt-1">
          {seconds < 2 ? "Ringing..." : `${mins}:${secs}`}
        </p>
      </div>

      {/* Center 130px Avatar */}
      <div className="flex items-center justify-center my-auto">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-primary/20 blur-xl animate-pulse" />
          <img
            src={call.avatar}
            alt={call.name}
            className="relative w-32.5 h-32.5 rounded-full object-cover ring-2 ring-white/25 shadow-2xl"
          />
        </div>
      </div>

      {/* 64px Call Controls */}
      <div className="liquid-glass-float rounded-[32px] px-5 py-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setSpeaker((v) => !v)}
          aria-label="Toggle speaker"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            speaker
              ? "bg-white text-on-white-pill"
              : "liquid-glass text-white hover:bg-white/15"
          }`}
        >
          <span className="material-symbols-outlined text-[24px]">
            volume_up
          </span>
        </button>

        <button
          type="button"
          onClick={() => setVideoOn((v) => !v)}
          aria-label="Toggle video"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            videoOn
              ? "bg-white text-on-white-pill"
              : "liquid-glass text-white hover:bg-white/15"
          }`}
        >
          <span className="material-symbols-outlined text-[24px]">
            {videoOn ? "videocam" : "videocam_off"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setMuted((v) => !v)}
          aria-label="Toggle microphone"
          className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-95 ${
            muted
              ? "bg-white text-on-white-pill"
              : "liquid-glass text-white hover:bg-white/15"
          }`}
        >
          <span className="material-symbols-outlined text-[24px]">
            {muted ? "mic_off" : "mic"}
          </span>
        </button>

        <button
          type="button"
          onClick={onEndCall}
          aria-label="End call"
          className="w-16 h-16 rounded-full bg-danger text-white flex items-center justify-center shadow-lg transition-transform active:scale-90 hover:brightness-110"
        >
          <span className="material-symbols-outlined text-[28px]">
            call_end
          </span>
        </button>
      </div>
    </div>
  );
}
