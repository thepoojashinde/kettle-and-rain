"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RoomAudioEngine } from "@/lib/audio";
import type {
  InteractiveTarget,
  LampLevel,
  TooltipState,
  WindowMood,
} from "@/types/room";
import { FloatingControlPill } from "./FloatingControlPill";
import { NotebookModal } from "./NotebookModal";
import { RoomScene } from "./RoomScene";

const NOTE_STORAGE_KEY = "kettle-and-rain.daily-line";
const MOOD_CYCLE: WindowMood[] = ["sunny", "rainy", "night"];

function getTooltipLabel(
  target: InteractiveTarget,
  windowMood: WindowMood,
  lampLevel: LampLevel,
  isSteaming: boolean,
  isVinylPlaying: boolean,
  isCatPurring: boolean
): string {
  switch (target) {
    case "window":
      if (windowMood === "sunny") return "Rain";
      if (windowMood === "rainy") return "Night";
      return "Sunlight";
    case "lamp":
      if (lampLevel === 0) return "Warm lamp";
      if (lampLevel === 1) return "Bright lamp";
      return "Dim lamp";
    case "kettle":
      return isSteaming ? "Rest kettle" : "Boil kettle";
    case "vinyl":
      return isVinylPlaying ? "Pause vinyl" : "Spin vinyl";
    case "notebook":
      return "Write a line";
    case "cat":
      return isCatPurring ? "Purring…" : "Pet cat";
  }
}

export function InteractiveRoom() {
  const [windowMood, setWindowMood] = useState<WindowMood>("rainy");
  const [lampLevel, setLampLevel] = useState<LampLevel>(1);
  const [isSteaming, setIsSteaming] = useState(false);
  const [isVinylPlaying, setIsVinylPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isUiHidden, setIsUiHidden] = useState(false);
  const [isNotebookOpen, setIsNotebookOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [pullChainKey, setPullChainKey] = useState(0);
  const [catStretchKey, setCatStretchKey] = useState(0);
  const [isCatPurring, setIsCatPurring] = useState(false);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const audioRef = useRef<RoomAudioEngine | null>(null);
  const purrUiTimerRef = useRef<number | null>(null);

  // Lazy-create the Web Audio engine only on the client
  const getAudio = useCallback((): RoomAudioEngine => {
    if (!audioRef.current) {
      audioRef.current = new RoomAudioEngine();
    }
    return audioRef.current;
  }, []);

  // Unlock AudioContext on first user gesture and gently sync rain if active
  const unlockAudio = useCallback((): RoomAudioEngine => {
    const audio = getAudio();
    audio.ensureContext();
    if (windowMood === "rainy") {
      audio.setRain(true);
    }
    return audio;
  }, [getAudio, windowMood]);

  // Load saved 1-line thought from localStorage after mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NOTE_STORAGE_KEY);
      if (saved) {
        setNoteText(saved);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  }, []);

  // Clean up audio context on unmount
  useEffect(() => {
    return () => {
      if (purrUiTimerRef.current !== null) {
        window.clearTimeout(purrUiTimerRef.current);
      }
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleToggleWindow = useCallback(() => {
    const audio = getAudio();
    audio.ensureContext();
    audio.playCue("window");

    setWindowMood((prev) => {
      const next = MOOD_CYCLE[(MOOD_CYCLE.indexOf(prev) + 1) % MOOD_CYCLE.length];
      audio.setRain(next === "rainy");
      setTooltip((current) =>
        current?.target === "window"
          ? {
              ...current,
              label: getTooltipLabel(
                "window",
                next,
                lampLevel,
                isSteaming,
                isVinylPlaying,
                isCatPurring
              ),
            }
          : current
      );
      return next;
    });
  }, [getAudio, isCatPurring, isSteaming, isVinylPlaying, lampLevel]);

  const handleToggleLamp = useCallback(() => {
    const audio = unlockAudio();
    audio.playCue("lamp");
    setPullChainKey((k) => k + 1);

    setLampLevel((prev) => {
      const next = ((prev + 1) % 3) as LampLevel;
      setTooltip((current) =>
        current?.target === "lamp"
          ? {
              ...current,
              label: getTooltipLabel(
                "lamp",
                windowMood,
                next,
                isSteaming,
                isVinylPlaying,
                isCatPurring
              ),
            }
          : current
      );
      return next;
    });
  }, [isCatPurring, isSteaming, isVinylPlaying, unlockAudio, windowMood]);

  const handleToggleKettle = useCallback(() => {
    const audio = unlockAudio();

    setIsSteaming((prev) => {
      const next = !prev;
      audio.setKettle(next);
      setTooltip((current) =>
        current?.target === "kettle"
          ? {
              ...current,
              label: getTooltipLabel(
                "kettle",
                windowMood,
                lampLevel,
                next,
                isVinylPlaying,
                isCatPurring
              ),
            }
          : current
      );
      return next;
    });
  }, [isCatPurring, isVinylPlaying, lampLevel, unlockAudio, windowMood]);

  const handleToggleVinyl = useCallback(() => {
    const audio = unlockAudio();

    setIsVinylPlaying((prev) => {
      const next = !prev;
      audio.setVinyl(next);
      setTooltip((current) =>
        current?.target === "vinyl"
          ? {
              ...current,
              label: getTooltipLabel(
                "vinyl",
                windowMood,
                lampLevel,
                isSteaming,
                next,
                isCatPurring
              ),
            }
          : current
      );
      return next;
    });
  }, [isCatPurring, isSteaming, lampLevel, unlockAudio, windowMood]);

  const handlePetCat = useCallback(() => {
    const audio = unlockAudio();
    audio.triggerPurr(2800);
    setCatStretchKey((k) => k + 1);
    setIsCatPurring(true);
    setTooltip((current) =>
      current?.target === "cat" ? { ...current, label: "Purring…" } : current
    );

    if (purrUiTimerRef.current !== null) {
      window.clearTimeout(purrUiTimerRef.current);
    }
    purrUiTimerRef.current = window.setTimeout(() => {
      setIsCatPurring(false);
      setTooltip((current) =>
        current?.target === "cat" ? { ...current, label: "Pet cat" } : current
      );
      purrUiTimerRef.current = null;
    }, 2800);
  }, [unlockAudio]);

  const handleOpenNotebook = useCallback(() => {
    const audio = unlockAudio();
    audio.playCue("page");
    setTooltip(null);
    setIsNotebookOpen(true);
  }, [unlockAudio]);

  const handleSaveNote = useCallback((text: string) => {
    setNoteText(text);
    try {
      if (text) {
        window.localStorage.setItem(NOTE_STORAGE_KEY, text);
      } else {
        window.localStorage.removeItem(NOTE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const audio = getAudio();
    audio.ensureContext();
    setIsMuted((prev) => {
      const next = !prev;
      audio.setMuted(next);
      // Sync current rain ambiance if the user unmutes while it's raining
      if (!next && windowMood === "rainy") {
        audio.setRain(true);
      }
      return next;
    });
  }, [getAudio, windowMood]);

  const handleToggleUiHidden = useCallback(() => {
    setTooltip(null);
    setIsUiHidden((prev) => !prev);
  }, []);

  const handleHoverTarget = useCallback(
    (target: InteractiveTarget, e: React.PointerEvent<SVGGElement>) => {
      if (isUiHidden || isNotebookOpen || e.pointerType === "touch") return;
      setTooltip({
        target,
        label: getTooltipLabel(
          target,
          windowMood,
          lampLevel,
          isSteaming,
          isVinylPlaying,
          isCatPurring
        ),
        x: e.clientX,
        y: e.clientY - 16,
      });
    },
    [
      isCatPurring,
      isNotebookOpen,
      isSteaming,
      isUiHidden,
      isVinylPlaying,
      lampLevel,
      windowMood,
    ]
  );

  const handleMoveTarget = useCallback(
    (target: InteractiveTarget, e: React.PointerEvent<SVGGElement>) => {
      if (isUiHidden || isNotebookOpen || e.pointerType === "touch") return;
      setTooltip({
        target,
        label: getTooltipLabel(
          target,
          windowMood,
          lampLevel,
          isSteaming,
          isVinylPlaying,
          isCatPurring
        ),
        x: e.clientX,
        y: e.clientY - 16,
      });
    },
    [
      isCatPurring,
      isNotebookOpen,
      isSteaming,
      isUiHidden,
      isVinylPlaying,
      lampLevel,
      windowMood,
    ]
  );

  const handleLeaveTarget = useCallback(() => {
    setTooltip(null);
  }, []);

  const isNight = windowMood === "night";

  return (
    <main className="relative h-dvh w-screen overflow-hidden">
      <RoomScene
        windowMood={windowMood}
        lampLevel={lampLevel}
        isSteaming={isSteaming}
        isVinylPlaying={isVinylPlaying}
        noteText={noteText}
        pullChainKey={pullChainKey}
        catStretchKey={catStretchKey}
        isCatPurring={isCatPurring}
        isUiHidden={isUiHidden}
        onToggleWindow={handleToggleWindow}
        onToggleLamp={handleToggleLamp}
        onToggleKettle={handleToggleKettle}
        onToggleVinyl={handleToggleVinyl}
        onOpenNotebook={handleOpenNotebook}
        onPetCat={handlePetCat}
        onHoverTarget={handleHoverTarget}
        onMoveTarget={handleMoveTarget}
        onLeaveTarget={handleLeaveTarget}
      />

      {/* Minimalist handwritten tooltip */}
      {tooltip && !isUiHidden && !isNotebookOpen && (
        <div
          className={`tooltip-bubble pointer-events-none fixed z-30 rounded-full border px-3.5 py-0.5 text-[15.5px] font-medium tracking-[0.01em] backdrop-blur-md shadow-[0_6px_18px_rgba(38,26,18,0.14)] ${
            isNight
              ? "border-[#EAE0D0]/22 bg-[#232740]/80 text-[#F6EFE4]"
              : "border-[#584437]/14 bg-[#FCF7EE]/88 text-[#4E3B2E]"
          }`}
          style={{
            left: tooltip.x,
            top: tooltip.y,
            fontFamily: "var(--font-caveat), cursive",
          }}
        >
          {tooltip.label}
        </div>
      )}

      <FloatingControlPill
        isMuted={isMuted}
        isUiHidden={isUiHidden}
        isNight={isNight}
        onToggleMute={handleToggleMute}
        onToggleUiHidden={handleToggleUiHidden}
      />

      <NotebookModal
        isOpen={isNotebookOpen}
        initialText={noteText}
        isNight={isNight}
        onSave={handleSaveNote}
        onClose={() => setIsNotebookOpen(false)}
      />
    </main>
  );
}
