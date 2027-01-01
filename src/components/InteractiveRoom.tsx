"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Timer } from "lucide-react";
import { RoomAudioEngine } from "@/lib/audio";
import {
  DEFAULT_SPOTIFY_EMBED,
  parseSpotifyLink,
  type SpotifyEmbedConfig,
} from "@/lib/spotifyEmbed";
import type {
  InteractiveTarget,
  LampLevel,
  TooltipState,
  WindowMood,
} from "@/types/room";
import { FloatingControlPill } from "./FloatingControlPill";
import { NotebookModal } from "./NotebookModal";
import { formatCountdown, PomodoroPanel } from "./PomodoroPanel";
import { RoomScene } from "./RoomScene";
import { SpotifyPanel } from "./SpotifyPanel";

const NOTE_STORAGE_KEY = "kettle-and-rain.daily-line";
const SPOTIFY_STORAGE_KEY = "kettle-and-rain.spotify";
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

  // Clean corner toggle panels (mutually exclusive)
  const [openPanel, setOpenPanel] = useState<"spotify" | "pomodoro" | null>(
    null
  );

  // Spotify embed config
  const [spotifyConfig, setSpotifyConfig] = useState<SpotifyEmbedConfig>(
    DEFAULT_SPOTIFY_EMBED
  );

  // Pomodoro timer state
  const [timerLabel, setTimerLabel] = useState("Focus");
  const [timerTotalSeconds, setTimerTotalSeconds] = useState(25 * 60);
  const [timerRemaining, setTimerRemaining] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerComplete, setIsTimerComplete] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);

  const audioRef = useRef<RoomAudioEngine | null>(null);
  const purrUiTimerRef = useRef<number | null>(null);

  const getAudio = useCallback((): RoomAudioEngine => {
    if (!audioRef.current) {
      audioRef.current = new RoomAudioEngine();
    }
    return audioRef.current;
  }, []);

  const unlockAudio = useCallback((): RoomAudioEngine => {
    const audio = getAudio();
    audio.ensureContext();
    if (windowMood === "rainy") {
      audio.setRain(true);
    }
    return audio;
  }, [getAudio, windowMood]);

  // Restore saved notebook line and custom Spotify playlist from localStorage
  useEffect(() => {
    try {
      const savedNote = window.localStorage.getItem(NOTE_STORAGE_KEY);
      if (savedNote) setNoteText(savedNote);

      const savedSpotify = window.localStorage.getItem(SPOTIFY_STORAGE_KEY);
      if (savedSpotify) {
        const parsed = parseSpotifyLink(savedSpotify);
        if (parsed) setSpotifyConfig(parsed);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }
  }, []);

  // Pomodoro countdown interval
  useEffect(() => {
    if (!isTimerRunning) return;

    const interval = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setIsTimerComplete(true);
          if (chimeEnabled) {
            getAudio().playTimerChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [chimeEnabled, getAudio, isTimerRunning]);

  // Gently mirror running timer in browser tab title
  useEffect(() => {
    if (isTimerRunning) {
      document.title = `${formatCountdown(timerRemaining)} • Kettle & Rain`;
    } else if (isTimerComplete) {
      document.title = "Done • Kettle & Rain";
    } else {
      document.title = "Kettle & Rain — A Quiet Desk";
    }
  }, [isTimerComplete, isTimerRunning, timerRemaining]);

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
    setOpenPanel(null);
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

  const handleChangeSpotify = useCallback((next: SpotifyEmbedConfig) => {
    setSpotifyConfig(next);
    try {
      if (
        next.id === DEFAULT_SPOTIFY_EMBED.id &&
        next.type === DEFAULT_SPOTIFY_EMBED.type
      ) {
        window.localStorage.removeItem(SPOTIFY_STORAGE_KEY);
      } else {
        window.localStorage.setItem(SPOTIFY_STORAGE_KEY, next.openUrl);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleSelectPreset = useCallback((label: string, minutes: number) => {
    const secs = minutes * 60;
    setTimerLabel(label);
    setTimerTotalSeconds(secs);
    setTimerRemaining(secs);
    setIsTimerRunning(false);
    setIsTimerComplete(false);
  }, []);

  const handleToggleTimerRun = useCallback(() => {
    getAudio().ensureContext();
    setIsTimerRunning((prev) => {
      if (!prev && isTimerComplete) {
        setTimerRemaining(timerTotalSeconds);
        setIsTimerComplete(false);
      }
      return !prev;
    });
  }, [getAudio, isTimerComplete, timerTotalSeconds]);

  const handleResetTimer = useCallback(() => {
    setIsTimerRunning(false);
    setIsTimerComplete(false);
    setTimerRemaining(timerTotalSeconds);
  }, [timerTotalSeconds]);

  const handleToggleMute = useCallback(() => {
    const audio = getAudio();
    audio.ensureContext();
    setIsMuted((prev) => {
      const next = !prev;
      audio.setMuted(next);
      if (!next && windowMood === "rainy") {
        audio.setRain(true);
      }
      return next;
    });
  }, [getAudio, windowMood]);

  const handleToggleUiHidden = useCallback(() => {
    setTooltip(null);
    setOpenPanel(null);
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
  const isTimerActive =
    isTimerRunning || isTimerComplete || timerRemaining < timerTotalSeconds;

  const pillSurface = isNight
    ? "border-[#EAE0D0]/20 bg-[#232740]/62 text-[#F2E9DB] hover:bg-[#2A2F4C]/80"
    : "border-[#5D4637]/16 bg-[#FCF7EE]/75 text-[#4E3B2E] hover:bg-[#FCF7EE]/92";

  const pillActive = isNight
    ? "border-[#E2C289]/55 bg-[#2A2F4C]/88 text-[#FCEAC6]"
    : "border-[#8A9C84]/65 bg-[#E8EFE6]/92 text-[#3B4A38]";

  return (
    <main className="relative h-dvh w-full overflow-hidden overflow-x-hidden">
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

      {/* Minimal top-right corner toggle buttons: Spotify + Pomodoro */}
      {!isUiHidden && (
        <div className="fixed right-4 top-[max(0.9rem,env(safe-area-inset-top))] z-40 flex items-center gap-2 sm:right-5 sm:top-5">
          <button
            type="button"
            onClick={() =>
              setOpenPanel((prev) => (prev === "spotify" ? null : "spotify"))
            }
            aria-expanded={openPanel === "spotify"}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium backdrop-blur-md shadow-[0_6px_20px_rgba(32,22,14,0.08)] transition ${
              openPanel === "spotify" ? pillActive : pillSurface
            }`}
          >
            <Music2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>Spotify</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenPanel((prev) => (prev === "pomodoro" ? null : "pomodoro"))
            }
            aria-expanded={openPanel === "pomodoro"}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-medium tabular-nums backdrop-blur-md shadow-[0_6px_20px_rgba(32,22,14,0.08)] transition ${
              openPanel === "pomodoro" || isTimerRunning
                ? pillActive
                : pillSurface
            }`}
          >
            <Timer className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
            <span>
              {isTimerActive && openPanel !== "pomodoro"
                ? isTimerComplete
                  ? "Done"
                  : formatCountdown(timerRemaining)
                : "Pomodoro"}
            </span>
          </button>
        </div>
      )}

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

      {/* Always-mounted Spotify panel (hidden via CSS when closed so audio continues!) */}
      <SpotifyPanel
        isOpen={openPanel === "spotify" && !isUiHidden}
        isNight={isNight}
        config={spotifyConfig}
        onChangeConfig={handleChangeSpotify}
        onClose={() => setOpenPanel(null)}
      />

      {/* Clean Pomodoro toggle panel */}
      <PomodoroPanel
        isOpen={openPanel === "pomodoro" && !isUiHidden}
        isNight={isNight}
        activeLabel={timerLabel}
        remainingSeconds={timerRemaining}
        totalSeconds={timerTotalSeconds}
        isRunning={isTimerRunning}
        isComplete={isTimerComplete}
        chimeEnabled={chimeEnabled}
        onSelectPreset={handleSelectPreset}
        onToggleRun={handleToggleTimerRun}
        onReset={handleResetTimer}
        onToggleChime={() => setChimeEnabled((prev) => !prev)}
        onClose={() => setOpenPanel(null)}
      />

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
