"use client";

import React, { useEffect, useState } from "react";

interface FloatingControlPillProps {
  isMuted: boolean;
  isUiHidden: boolean;
  isNight: boolean;
  onToggleMute: () => void;
  onToggleUiHidden: () => void;
}

export function FloatingControlPill({
  isMuted,
  isUiHidden,
  isNight,
  onToggleMute,
  onToggleUiHidden,
}: FloatingControlPillProps) {
  const [clock, setClock] = useState<string>("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };
    updateClock();
    const interval = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const surfaceClass = isNight
    ? "border-[#EAE0D0]/20 bg-[#232740]/55 text-[#F2E9DB]"
    : "border-[#5D4637]/15 bg-[#FCF7EE]/65 text-[#564234]";

  const buttonHover = isNight
    ? "hover:bg-[#FAF2E6]/15"
    : "hover:bg-[#5D4637]/10";

  // When UI is hidden (for clean Reel screen recordings), collapse to a tiny whisper-quiet eye button
  if (isUiHidden) {
    return (
      <div className="fixed bottom-4 right-5 z-40">
        <button
          type="button"
          onClick={onToggleUiHidden}
          aria-label="Show controls"
          title="Show UI"
          className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 opacity-20 hover:opacity-90 ${surfaceClass}`}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
            <circle cx="12" cy="12" r="2.8" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fixed bottom-4 right-5 z-40 flex items-center gap-1 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-all duration-500 shadow-[0_6px_24px_rgba(40,28,20,0.08)] ${surfaceClass}`}
    >
      {/* Master Mute / Unmute */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? "Unmute sound" : "Mute sound"}
        title={isMuted ? "Unmute" : "Mute"}
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${buttonHover}`}
      >
        {isMuted ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 5 6 9H3v6h3l5 4V5Z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.8 5.5a9.2 9.2 0 0 1 0 13" />
          </svg>
        )}
      </button>

      {/* Hide UI toggle for clean screen-recordings */}
      <button
        type="button"
        onClick={onToggleUiHidden}
        aria-label="Hide interface"
        title="Hide UI"
        className={`flex h-7 w-7 items-center justify-center rounded-full transition ${buttonHover}`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" y1="2" x2="22" y2="22" />
        </svg>
      </button>

      {/* Soft divider */}
      <span
        className={`mx-1 h-3.5 w-px ${isNight ? "bg-[#F2E9DB]/20" : "bg-[#5D4637]/15"}`}
        aria-hidden="true"
      />

      {/* Current local time */}
      <span className="min-w-[54px] pr-1 text-center text-[11.5px] font-medium tabular-nums tracking-[0.02em] opacity-85">
        {clock || "--:--"}
      </span>
    </div>
  );
}
