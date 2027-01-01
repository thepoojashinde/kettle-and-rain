"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Music2, RotateCcw, X } from "lucide-react";
import {
  DEFAULT_SPOTIFY_EMBED,
  parseSpotifyLink,
  type SpotifyEmbedConfig,
} from "@/lib/spotifyEmbed";

interface SpotifyPanelProps {
  isOpen: boolean;
  isNight: boolean;
  config: SpotifyEmbedConfig;
  onChangeConfig: (next: SpotifyEmbedConfig) => void;
  onClose: () => void;
}

/**
 * Keeps the Spotify iframe mounted even when closed (hidden via CSS opacity & visibility)
 * so music playback continues seamlessly without cutting off when toggling the panel.
 */
export function SpotifyPanel({
  isOpen,
  isNight,
  config,
  onChangeConfig,
  onClose,
}: SpotifyPanelProps) {
  const [linkInput, setLinkInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const isCustom =
    config.id !== DEFAULT_SPOTIFY_EMBED.id ||
    config.type !== DEFAULT_SPOTIFY_EMBED.type;

  const surface = isNight
    ? "border-[#EAE0D0]/20 bg-[#202338]/92 text-[#F4ECE0] sm:bg-[#202338]/84"
    : "border-[#D8C7B2] bg-[#FCF7EE]/96 text-[#4E3B2E] sm:bg-[#FCF7EE]/90";

  const subtleText = isNight ? "text-[#CFC6B8]" : "text-[#826C5B]";
  const inputStyle = isNight
    ? "border-[#EAE0D0]/22 bg-[#16192A]/80 text-[#F6EFE4] placeholder-[#9B93A8] focus:border-[#E6C58D]"
    : "border-[#D6C4AE] bg-[#FFFBF4] text-[#4B3A2E] placeholder-[#AE9A86] focus:border-[#9A7D62]";

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSpotifyLink(linkInput);
    if (!parsed) {
      setError("Paste a valid Spotify playlist, album, or track URL.");
      return;
    }
    onChangeConfig(parsed);
    setLinkInput("");
    setError(null);
    setShowCustom(false);
  };

  const handleReset = () => {
    onChangeConfig(DEFAULT_SPOTIFY_EMBED);
    setLinkInput("");
    setError(null);
  };

  return (
    <>
      {/* Mobile backdrop scrim when open (hidden with CSS so iframe never unmounts) */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-[#1B1410]/28 backdrop-blur-[2px] transition-opacity duration-250 sm:hidden ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        aria-label="Spotify music player"
        aria-hidden={!isOpen}
        className={`fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-h-[80dvh] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border p-3.5 shadow-[0_18px_48px_rgba(28,20,14,0.22)] backdrop-blur-xl transition-all duration-300 ease-out sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-[max(4rem,calc(env(safe-area-inset-top)+3.25rem))] sm:mx-0 sm:w-[340px] ${surface} ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-3 scale-[0.97] opacity-0 sm:-translate-y-2"
        }`}
        style={{ visibility: isOpen ? "visible" : "hidden" }}
      >
        {/* Header */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <Music2 className="h-4 w-4 shrink-0 opacity-80 sm:h-3.5 sm:w-3.5" />
            <span className="truncate text-[13px] font-semibold tracking-[0.02em]">
              {config.label}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <a
              href={config.openUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open in Spotify"
              title="Open in Spotify"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${isNight ? "hover:bg-white/10" : "hover:bg-[#5D4637]/10"}`}
            >
              <ExternalLink className="h-3.5 w-3.5 opacity-75" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Hide Spotify player"
              className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-7 sm:w-7 ${isNight ? "hover:bg-white/10" : "hover:bg-[#5D4637]/10"}`}
            >
              <X className="h-4 w-4 opacity-80 sm:h-3.5 sm:w-3.5" />
            </button>
          </div>
        </div>

        {/* Embedded Spotify iframe — stays mounted while hidden so playback continues */}
        <div className="overflow-hidden rounded-xl border border-black/15 bg-[#1E1E1E]">
          <iframe
            key={config.embedUrl}
            title={`Spotify ${config.type} player`}
            src={config.embedUrl}
            width="100%"
            height="152"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            className="block w-full border-0"
          />
        </div>

        {/* Custom playlist URL input + reset */}
        <div className="mt-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setShowCustom((prev) => !prev);
                setError(null);
              }}
              className={`py-1 text-[12px] font-medium underline-offset-2 transition hover:underline sm:py-0 ${subtleText}`}
            >
              {showCustom ? "Cancel" : "Use your own playlist"}
            </button>

            {isCustom && (
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex items-center gap-1 py-1 text-[12px] font-medium transition hover:opacity-100 sm:py-0 ${subtleText} opacity-85`}
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {showCustom && (
            <form onSubmit={handleApply} className="mt-2">
              <div className="flex gap-2">
                <input
                  type="url"
                  value={linkInput}
                  onChange={(e) => {
                    setLinkInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="open.spotify.com/playlist/..."
                  className={`min-h-[40px] min-w-0 flex-1 rounded-xl border px-3 py-1.5 text-[16px] focus:outline-none sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:text-[12px] ${inputStyle}`}
                />
                <button
                  type="submit"
                  className={`min-h-[40px] shrink-0 rounded-xl px-3.5 py-1.5 text-[12.5px] font-medium transition sm:min-h-0 sm:rounded-lg sm:px-3 sm:text-[12px] ${
                    isNight
                      ? "bg-[#D9B982] text-[#22243A] hover:bg-[#E4C795]"
                      : "bg-[#8A9C84] text-[#FCF9F3] hover:bg-[#7A8C74]"
                  }`}
                >
                  Load
                </button>
              </div>
              {error && (
                <p
                  className={`mt-1.5 text-[11.5px] ${isNight ? "text-[#F2A69A]" : "text-[#A65343]"}`}
                >
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </aside>
    </>
  );
}
