"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff, Pause, Play, RotateCcw, Timer, X } from "lucide-react";

export const POMODORO_PRESETS = [
  { id: "focus", label: "Focus", minutes: 25 },
  { id: "deep", label: "Deep Work", minutes: 50 },
  { id: "break", label: "Break", minutes: 5 },
] as const;

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface PomodoroPanelProps {
  isOpen: boolean;
  isNight: boolean;
  activeLabel: string;
  remainingSeconds: number;
  totalSeconds: number;
  isRunning: boolean;
  isComplete: boolean;
  chimeEnabled: boolean;
  onSelectPreset: (label: string, minutes: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onToggleChime: () => void;
  onClose: () => void;
}

export function PomodoroPanel({
  isOpen,
  isNight,
  activeLabel,
  remainingSeconds,
  totalSeconds,
  isRunning,
  isComplete,
  chimeEnabled,
  onSelectPreset,
  onToggleRun,
  onReset,
  onToggleChime,
  onClose,
}: PomodoroPanelProps) {
  const [customMinutes, setCustomMinutes] = useState("15");

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const progress =
    totalSeconds > 0
      ? Math.min(1, Math.max(0, 1 - remainingSeconds / totalSeconds))
      : 0;

  const surface = isNight
    ? "border-[#EAE0D0]/20 bg-[#202338]/92 text-[#F4ECE0] sm:bg-[#202338]/84"
    : "border-[#D8C7B2] bg-[#FCF7EE]/96 text-[#4E3B2E] sm:bg-[#FCF7EE]/90";

  const pillIdle = isNight
    ? "border-[#EAE0D0]/18 bg-white/5 text-[#DCD3C4] hover:bg-white/10"
    : "border-[#D8C8B4] bg-[#F5ECE0]/85 text-[#6B5544] hover:bg-[#ECE0CF]";

  const pillActive = isNight
    ? "border-[#DFBE87] bg-[#D9B982]/22 text-[#FCEAC6]"
    : "border-[#8A9C84] bg-[#E8EFE6] text-[#3F4E3C]";

  const handleCustomApply = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(customMinutes));
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 180) return;
    onSelectPreset("Custom", parsed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mobile backdrop scrim */}
          <motion.div
            key="pomo-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-[#1B1410]/28 backdrop-blur-[2px] sm:hidden"
          />

          <motion.aside
            key="pomo-panel"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            aria-label="Pomodoro timer"
            className={`fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-h-[80dvh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border p-4 shadow-[0_18px_48px_rgba(28,20,14,0.22)] backdrop-blur-xl sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] sm:mx-0 sm:w-[308px] ${surface}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Timer className="h-4 w-4 opacity-80 sm:h-3.5 sm:w-3.5" />
                <span className="text-[13px] font-semibold tracking-[0.02em]">
                  Pomodoro
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onToggleChime}
                  aria-label={
                    chimeEnabled
                      ? "Mute completion chime"
                      : "Enable completion chime"
                  }
                  title={chimeEnabled ? "Chime on" : "Chime off"}
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${isNight ? "hover:bg-white/10" : "hover:bg-[#5D4637]/10"}`}
                >
                  {chimeEnabled ? (
                    <Bell className="h-3.5 w-3.5 opacity-80" />
                  ) : (
                    <BellOff className="h-3.5 w-3.5 opacity-45" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Hide Pomodoro timer"
                  className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${isNight ? "hover:bg-white/10" : "hover:bg-[#5D4637]/10"}`}
                >
                  <X className="h-4 w-4 opacity-80 sm:h-3.5 sm:w-3.5" />
                </button>
              </div>
            </div>

            {/* Countdown */}
            <div className="mt-3 text-center">
              <p className="font-serif text-[44px] font-normal leading-none tracking-[0.02em] tabular-nums sm:text-[40px]">
                {formatCountdown(remainingSeconds)}
              </p>
              <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] opacity-65">
                {isComplete ? "Session complete" : activeLabel}
              </p>
              <div
                className={`mt-3 h-1 w-full overflow-hidden rounded-full ${isNight ? "bg-white/10" : "bg-[#5D4637]/10"}`}
              >
                <motion.div
                  animate={{ scaleX: progress }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  style={{ transformOrigin: "left center" }}
                  className={`h-full w-full ${isNight ? "bg-[#E2C289]" : "bg-[#8A9C84]"}`}
                />
              </div>
            </div>

            {/* Start / Pause / Reset */}
            <div className="mt-3.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={onToggleRun}
                className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium transition sm:h-9 ${
                  isNight
                    ? "bg-[#D9B982] text-[#22243A] hover:bg-[#E5C997]"
                    : "bg-[#8A9C84] text-[#FCF9F3] hover:bg-[#798C73]"
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 pl-0.5" />
                    <span>{isComplete ? "Restart" : "Start"}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onReset}
                aria-label="Reset timer"
                title="Reset"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition sm:h-9 sm:w-9 ${pillIdle}`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Presets */}
            <div className="mt-3.5 grid grid-cols-3 gap-1.5">
              {POMODORO_PRESETS.map((preset) => {
                const active =
                  activeLabel === preset.label &&
                  totalSeconds === preset.minutes * 60;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.label, preset.minutes)}
                    className={`min-h-[44px] rounded-lg border px-1.5 py-1.5 text-center transition sm:min-h-0 ${active ? pillActive : pillIdle}`}
                  >
                    <span className="block text-[11.5px] font-semibold">
                      {preset.minutes}m
                    </span>
                    <span className="block truncate text-[10px] opacity-75">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom minutes input (>=16px on mobile to prevent iOS auto-zoom) */}
            <form onSubmit={handleCustomApply} className="mt-2.5 flex gap-1.5">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                aria-label="Custom minutes"
                className={`min-h-[40px] w-full rounded-xl border px-3 py-1 text-[16px] tabular-nums focus:outline-none sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:text-[12px] ${
                  isNight
                    ? "border-[#EAE0D0]/20 bg-[#16192A]/80 text-[#F4ECE0]"
                    : "border-[#D8C8B4] bg-[#FFFBF4] text-[#4E3B2E]"
                }`}
              />
              <button
                type="submit"
                className={`min-h-[40px] shrink-0 rounded-xl border px-3.5 py-1 text-[12px] font-medium transition sm:min-h-0 sm:rounded-lg sm:px-3 sm:text-[11.5px] ${pillIdle}`}
              >
                Set min
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
