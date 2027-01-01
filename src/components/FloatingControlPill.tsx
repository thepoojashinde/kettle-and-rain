"use client";

import React, { useEffect, useState } from "react";
import { Eye, EyeOff, Volume2, VolumeX } from "lucide-react";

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
    ? "border-[#EAE0D0]/20 bg-[#232740]/58 text-[#F2E9DB]"
    : "border-[#5D4637]/15 bg-[#FCF7EE]/68 text-[#564234]";

  const buttonHover = isNight
    ? "hover:bg-[#FAF2E6]/15"
    : "hover:bg-[#5D4637]/10";

  if (isUiHidden) {
    return (
      <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 sm:right-5">
        <button
          type="button"
          onClick={onToggleUiHidden}
          aria-label="Show controls"
          title="Show UI"
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 opacity-25 hover:opacity-90 sm:h-8 sm:w-8 ${surfaceClass}`}
        >
          <Eye className="h-3.5 w-3.5" strokeWidth={1.9} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-40 flex items-center gap-1 rounded-full border px-2.5 py-1.5 backdrop-blur-md transition-all duration-500 shadow-[0_6px_24px_rgba(40,28,20,0.08)] sm:right-5 ${surfaceClass}`}
    >
      {/* Master Mute / Unmute */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? "Unmute sound" : "Mute sound"}
        title={isMuted ? "Unmute" : "Mute"}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${buttonHover}`}
      >
        {isMuted ? (
          <VolumeX className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.9} />
        ) : (
          <Volume2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.9} />
        )}
      </button>

      {/* Hide UI toggle for clean screen-recordings */}
      <button
        type="button"
        onClick={onToggleUiHidden}
        aria-label="Hide interface"
        title="Hide UI"
        className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${buttonHover}`}
      >
        <EyeOff className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.9} />
      </button>

      {/* Soft divider */}
      <span
        className={`mx-1 h-3.5 w-px ${isNight ? "bg-[#F2E9DB]/20" : "bg-[#5D4637]/15"}`}
        aria-hidden="true"
      />

      {/* Current local time */}
      <span className="min-w-[48px] pr-1 text-center text-[11.5px] font-medium tabular-nums tracking-[0.02em] opacity-85 sm:min-w-[54px]">
        {clock || "--:--"}
      </span>
    </div>
  );
}
