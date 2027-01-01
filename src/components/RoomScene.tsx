"use client";

import React, { useEffect, useState } from "react";
import type { InteractiveTarget, LampLevel, WindowMood } from "@/types/room";

interface RoomSceneProps {
  windowMood: WindowMood;
  lampLevel: LampLevel;
  isSteaming: boolean;
  isVinylPlaying: boolean;
  noteText: string;
  pullChainKey: number;
  catStretchKey: number;
  isCatPurring: boolean;
  isUiHidden: boolean;
  onToggleWindow: () => void;
  onToggleLamp: () => void;
  onToggleKettle: () => void;
  onToggleVinyl: () => void;
  onOpenNotebook: () => void;
  onPetCat: () => void;
  onHoverTarget: (
    target: InteractiveTarget,
    e: React.PointerEvent<SVGGElement>
  ) => void;
  onMoveTarget: (
    target: InteractiveTarget,
    e: React.PointerEvent<SVGGElement>
  ) => void;
  onLeaveTarget: () => void;
}

const RAIN_STREAKS = [
  { x: 562, y: 120, len: 34, delay: "0s", dur: "1.65s" },
  { x: 598, y: 155, len: 28, delay: "0.45s", dur: "1.4s" },
  { x: 632, y: 105, len: 38, delay: "0.9s", dur: "1.75s" },
  { x: 668, y: 132, len: 30, delay: "0.2s", dur: "1.55s" },
  { x: 704, y: 112, len: 36, delay: "1.15s", dur: "1.6s" },
  { x: 742, y: 144, len: 32, delay: "0.6s", dur: "1.45s" },
  { x: 778, y: 118, len: 40, delay: "0.1s", dur: "1.8s" },
  { x: 814, y: 150, len: 26, delay: "0.78s", dur: "1.5s" },
  { x: 852, y: 126, len: 34, delay: "1.35s", dur: "1.7s" },
  { x: 882, y: 162, len: 29, delay: "0.35s", dur: "1.42s" },
  { x: 580, y: 195, len: 25, delay: "1.05s", dur: "1.52s" },
  { x: 650, y: 210, len: 33, delay: "0.52s", dur: "1.68s" },
  { x: 726, y: 185, len: 27, delay: "1.28s", dur: "1.38s" },
  { x: 796, y: 205, len: 31, delay: "0.7s", dur: "1.62s" },
  { x: 866, y: 190, len: 24, delay: "0.18s", dur: "1.48s" },
];

const GLASS_DROPLETS = [
  { cx: 590, cy: 290, r: 2.2 },
  { cx: 616, cy: 334, r: 1.7 },
  { cx: 662, cy: 258, r: 2.1 },
  { cx: 694, cy: 356, r: 1.8 },
  { cx: 760, cy: 242, r: 2.0 },
  { cx: 786, cy: 318, r: 2.4 },
  { cx: 830, cy: 274, r: 1.9 },
  { cx: 858, cy: 362, r: 1.6 },
  { cx: 628, cy: 194, r: 1.8 },
  { cx: 814, cy: 196, r: 2.0 },
];

const STARS = [
  { cx: 582, cy: 222, r: 1.7, delay: "0s", dur: "3.4s" },
  { cx: 612, cy: 170, r: 2.1, delay: "1.1s", dur: "4.1s" },
  { cx: 648, cy: 206, r: 1.4, delay: "0.6s", dur: "3.0s" },
  { cx: 682, cy: 146, r: 1.9, delay: "1.7s", dur: "3.8s" },
  { cx: 718, cy: 184, r: 1.3, delay: "0.3s", dur: "4.4s" },
  { cx: 760, cy: 142, r: 2.2, delay: "0.9s", dur: "3.5s" },
  { cx: 804, cy: 246, r: 1.6, delay: "1.4s", dur: "3.2s" },
  { cx: 846, cy: 194, r: 2.0, delay: "0.4s", dur: "4.0s" },
  { cx: 874, cy: 256, r: 1.5, delay: "1.9s", dur: "3.6s" },
  { cx: 602, cy: 288, r: 1.4, delay: "0.8s", dur: "4.2s" },
  { cx: 738, cy: 268, r: 1.6, delay: "1.5s", dur: "3.3s" },
];

// Fairy lights draped along the inner top arch of the window
const FAIRY_LIGHTS = [
  { x: 556, y: 242, delay: "0s", dur: "3.4s" },
  { x: 580, y: 196, delay: "0.7s", dur: "2.9s" },
  { x: 614, y: 158, delay: "1.3s", dur: "3.6s" },
  { x: 662, y: 132, delay: "0.4s", dur: "3.1s" },
  { x: 720, y: 122, delay: "1.6s", dur: "3.8s" },
  { x: 778, y: 132, delay: "0.9s", dur: "2.8s" },
  { x: 826, y: 158, delay: "1.1s", dur: "3.5s" },
  { x: 860, y: 196, delay: "0.2s", dur: "3.2s" },
  { x: 884, y: 242, delay: "1.8s", dur: "3.7s" },
];

const MUSIC_NOTES = [
  { glyph: "♪", x: 966, y: 518, delay: "0s", dur: "3.1s", size: 22 },
  { glyph: "♫", x: 1018, y: 506, delay: "1.05s", dur: "3.6s", size: 19 },
  { glyph: "♪", x: 1068, y: 518, delay: "2.1s", dur: "3.3s", size: 17 },
  { glyph: "♩", x: 992, y: 512, delay: "2.6s", dur: "3.5s", size: 16 },
];

function wrapNotebookLines(
  text: string,
  maxChars = 18,
  maxLines = 3
): string[] {
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length === maxLines) {
          lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 1)}…`;
          return lines;
        }
      }
      current =
        word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function RoomScene({
  windowMood,
  lampLevel,
  isSteaming,
  isVinylPlaying,
  noteText,
  pullChainKey,
  catStretchKey,
  isCatPurring,
  isUiHidden,
  onToggleWindow,
  onToggleLamp,
  onToggleKettle,
  onToggleVinyl,
  onOpenNotebook,
  onPetCat,
  onHoverTarget,
  onMoveTarget,
  onLeaveTarget,
}: RoomSceneProps) {
  const isNight = windowMood === "night";
  const isRainy = windowMood === "rainy";
  const isSunny = windowMood === "sunny";

  const inkStroke = "#523D30";
  const hotspotClass = isNight
    ? "room-hotspot room-hotspot-night"
    : "room-hotspot";

  const noteLines = wrapNotebookLines(noteText, 18, 3);

  // Richer, moodier ambient overlay balances window mood with lamp brightness
  const nightOverlayOpacity =
    lampLevel === 0 ? 0.72 : lampLevel === 1 ? 0.48 : 0.32;
  const rainyOverlayOpacity =
    lampLevel === 0 ? 0.36 : lampLevel === 1 ? 0.22 : 0.13;

  const lampGlowOpacity = lampLevel === 0 ? 0 : lampLevel === 1 ? 0.62 : 0.96;
  const deskPoolOpacity = lampLevel === 0 ? 0 : lampLevel === 1 ? 0.56 : 0.9;
  const fairyOpacity = isNight ? 1 : isRainy ? 0.88 : 0.45;

  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      const ratio = window.innerWidth / Math.max(1, window.innerHeight);
      setIsCompactViewport(window.innerWidth < 768 || ratio < 1.18);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const backdropColor = isNight
    ? "#24253B"
    : isRainy
      ? "#C7C8C8"
      : "#F2E6D5";

  const handleKeyDown = (
    e: React.KeyboardEvent<SVGGElement>,
    action: () => void
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden transition-colors duration-1000"
      style={{
        backgroundColor: backdropColor,
        backgroundImage: isNight
          ? "linear-gradient(to bottom, #454155 0%, #332F42 66%, #4A3528 66%, #2F2119 100%)"
          : isRainy
            ? "linear-gradient(to bottom, #CBC5BA 0%, #ADA59A 66%, #9E734B 66%, #5D4230 100%)"
            : "linear-gradient(to bottom, #F6ECDD 0%, #E3CFBA 66%, #C3986B 66%, #6F4F37 100%)",
      }}
    >
      <svg
        viewBox={isCompactViewport ? "220 42 1030 768" : "0 0 1440 900"}
        preserveAspectRatio={isCompactViewport ? "xMidYMid meet" : "xMidYMid slice"}
        className="h-full w-full select-none"
        role="img"
        aria-label="Hand-drawn cozy illustrated desk corner with an arched window, warm fairy lights, sleeping cat, desk lamp, steaming kettle, stacked books, open notebook, and vinyl record player"
      >
        <defs>
          {/* Subtle hand-drawn ink wobble filter (organic dip-pen linework) */}
          <filter
            id="handDrawnInk"
            x="-60"
            y="-40"
            width="1560"
            height="980"
            filterUnits="userSpaceOnUse"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.022"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.85"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          {/* Wall gradients per mood for richer atmosphere */}
          <linearGradient id="wallSunny" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F9F0E1" />
            <stop offset="68%" stopColor="#EFE1CE" />
            <stop offset="100%" stopColor="#E1CCB3" />
          </linearGradient>
          <linearGradient id="wallRainy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCD7CE" />
            <stop offset="68%" stopColor="#CBC5BA" />
            <stop offset="100%" stopColor="#B8B0A4" />
          </linearGradient>
          <linearGradient id="wallNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5D596B" />
            <stop offset="68%" stopColor="#4A4557" />
            <stop offset="100%" stopColor="#3B3648" />
          </linearGradient>

          {/* Window sky gradients */}
          <linearGradient id="skySunny" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4E1EB" />
            <stop offset="56%" stopColor="#F4E9CE" />
            <stop offset="100%" stopColor="#FBDDA2" />
          </linearGradient>
          <linearGradient id="skyRainy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6B7E8F" />
            <stop offset="60%" stopColor="#90A3B0" />
            <stop offset="100%" stopColor="#B6C3CA" />
          </linearGradient>
          <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#141830" />
            <stop offset="62%" stopColor="#232C50" />
            <stop offset="100%" stopColor="#3B4573" />
          </linearGradient>

          {/* Sunbeam shaft gradient */}
          <linearGradient id="sunbeamGrad" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor="#FFF2C6" stopOpacity="0.46" />
            <stop offset="55%" stopColor="#FFE9B5" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFE9B5" stopOpacity="0" />
          </linearGradient>

          {/* Desk surface gradients */}
          <linearGradient id="deskTopGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D3AA7E" />
            <stop offset="52%" stopColor="#C29466" />
            <stop offset="100%" stopColor="#B08154" />
          </linearGradient>
          <linearGradient id="deskEdgeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9E734B" />
            <stop offset="100%" stopColor="#825C3A" />
          </linearGradient>
          <linearGradient id="deskUnderGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#694B35" />
            <stop offset="100%" stopColor="#523A29" />
          </linearGradient>

          {/* Layered lamp radial glow gradients */}
          <radialGradient id="lampWideWash" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD88A" stopOpacity="0.52" />
            <stop offset="40%" stopColor="#F8BC66" stopOpacity="0.24" />
            <stop offset="75%" stopColor="#F2A954" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#F2A954" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="lampAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF0BA" stopOpacity="0.95" />
            <stop offset="28%" stopColor="#FFD27A" stopOpacity="0.56" />
            <stop offset="62%" stopColor="#F8BA62" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F8BA62" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="lampDeskPool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF3CC" stopOpacity="0.84" />
            <stop offset="38%" stopColor="#FDD68E" stopOpacity="0.44" />
            <stop offset="72%" stopColor="#F5BC6C" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#F5BC6C" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="lampShadeInner" cx="50%" cy="20%" r="80%">
            <stop offset="0%" stopColor="#FFF9E3" />
            <stop offset="100%" stopColor="#E6C386" />
          </radialGradient>

          {/* Fairy light warm bulb halo */}
          <radialGradient id="fairyHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF2C2" stopOpacity="0.95" />
            <stop offset="36%" stopColor="#FFCF70" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFCF70" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FFE5A0" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFE5A0" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4D2" stopOpacity="0.56" />
            <stop offset="50%" stopColor="#E8DFF8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#E8DFF8" stopOpacity="0" />
          </radialGradient>

          {/* Subtle kettle warmth gradient */}
          <linearGradient id="kettleBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D78A70" />
            <stop offset="60%" stopColor="#C16F57" />
            <stop offset="100%" stopColor="#A45742" />
          </linearGradient>

          {/* Ambient cozy vignette */}
          <radialGradient id="roomVignette" cx="50%" cy="48%" r="66%">
            <stop offset="0%" stopColor="#2A1E17" stopOpacity="0" />
            <stop offset="68%" stopColor="#2A1E17" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#221712" stopOpacity="0.28" />
          </radialGradient>

          {/* Mask to gently punch warm light out of the night/rain overlay */}
          <radialGradient id="nightMaskHole" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="black" stopOpacity="0.95" />
            <stop offset="46%" stopColor="black" stopOpacity="0.58" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </radialGradient>

          <mask id="ambientLampMask">
            <rect x="-60" y="-40" width="1560" height="980" fill="white" />
            {/* Desk lamp light carved out warmly */}
            <ellipse
              cx="450"
              cy="585"
              rx="455"
              ry="340"
              fill="url(#nightMaskHole)"
              style={{
                opacity: lampLevel === 0 ? 0 : lampLevel === 1 ? 0.78 : 1,
                transformOrigin: "450px 585px",
                transform: lampLevel === 2 ? "scale(1.1)" : "scale(0.86)",
                transition:
                  "opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            />
            {/* Fairy light arch gentle warm glow carved out */}
            <ellipse
              cx="720"
              cy="178"
              rx="235"
              ry="118"
              fill="url(#nightMaskHole)"
              style={{ opacity: isNight ? 0.68 : 0.44 }}
            />
            {/* Soft window light cut */}
            <ellipse
              cx="720"
              cy="300"
              rx="215"
              ry="190"
              fill="url(#nightMaskHole)"
              style={{ opacity: isNight ? 0.52 : 0.38 }}
            />
          </mask>

          {/* Arched window glass clip path */}
          <clipPath id="windowGlassClip">
            <path d="M 544 422 L 544 268 A 176 164 0 0 1 896 268 L 896 422 Z" />
          </clipPath>
        </defs>

        {/* ===================== WALL BASE (smooth mood crossfade) ===================== */}
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="660"
          fill="url(#wallSunny)"
          className="ambient-transition"
          style={{ opacity: isSunny ? 1 : 0 }}
        />
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="660"
          fill="url(#wallRainy)"
          className="ambient-transition"
          style={{ opacity: isRainy ? 1 : 0 }}
        />
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="660"
          fill="url(#wallNight)"
          className="ambient-transition"
          style={{ opacity: isNight ? 1 : 0 }}
        />

        {/* ===================== HAND-DRAWN ILLUSTRATION LAYER ===================== */}
        <g filter="url(#handDrawnInk)">
          {/* Subtle warm plaster lines */}
          <g opacity={isNight ? "0.1" : "0.22"}>
            <line x1="180" y1="0" x2="180" y2="590" stroke="#A68E77" strokeWidth="1" />
            <line x1="410" y1="0" x2="410" y2="590" stroke="#A68E77" strokeWidth="1" />
            <line x1="1030" y1="0" x2="1030" y2="590" stroke="#A68E77" strokeWidth="1" />
            <line x1="1260" y1="0" x2="1260" y2="590" stroke="#A68E77" strokeWidth="1" />
          </g>

          {/* Soft lower wainscoting rail */}
          <rect
            x="-60"
            y="492"
            width="1560"
            height="106"
            fill={isNight ? "#3A3545" : isRainy ? "#BEB7AC" : "#E8DAC8"}
            className="ambient-transition"
          />
          <rect
            x="-60"
            y="486"
            width="1560"
            height="9"
            rx="4"
            fill={isNight ? "#484255" : isRainy ? "#B2AAA0" : "#DBCBBA"}
            className="ambient-transition"
          />
          <line
            x1="-60"
            y1="495"
            x2="1500"
            y2="495"
            stroke={inkStroke}
            strokeWidth="1.5"
            opacity="0.45"
          />
          {/* Vertical wainscot grooves */}
          <g
            stroke={isNight ? "#2B2734" : "#9E8D7B"}
            strokeWidth="1.2"
            opacity={isNight ? "0.38" : "0.35"}
          >
            {Array.from({ length: 18 }).map((_, i) => (
              <line key={i} x1={i * 88 + 18} y1="496" x2={i * 88 + 18} y2="592" />
            ))}
          </g>

          {/* ===================== WALL DECOR: LEFT BOTANICAL PRINT (moved closer) ===================== */}
          <g transform="translate(284, 198)" opacity="0.96">
            <rect x="6" y="8" width="126" height="156" rx="8" fill="#5A4535" opacity="0.16" />
            <rect
              x="0"
              y="0"
              width="126"
              height="156"
              rx="7"
              fill="#B38963"
              stroke={inkStroke}
              strokeWidth="2.3"
            />
            <rect x="9" y="9" width="108" height="138" rx="4" fill="#F8F2E7" />
            <rect x="20" y="20" width="86" height="116" rx="3" fill="#EDE4D5" />
            <path
              d="M 63 118 Q 61 82 65 44"
              fill="none"
              stroke="#687F67"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <ellipse cx="49" cy="94" rx="13" ry="6" transform="rotate(-28 49 94)" fill="#889D84" />
            <ellipse cx="78" cy="88" rx="13" ry="6" transform="rotate(24 78 88)" fill="#98AB94" />
            <ellipse cx="50" cy="68" rx="12" ry="5.5" transform="rotate(-32 50 68)" fill="#98AB94" />
            <ellipse cx="77" cy="64" rx="11.5" ry="5.2" transform="rotate(30 77 64)" fill="#889D84" />
            <ellipse cx="65" cy="44" rx="5.5" ry="10" fill="#788E76" />
          </g>

          {/* ===================== WALL DECOR: RIGHT FLOATING SHELF (moved closer) ===================== */}
          <g transform="translate(1012, 228)">
            <rect x="8" y="32" width="194" height="10" rx="5" fill="#5A4535" opacity="0.16" />
            <rect
              x="22"
              y="-40"
              width="22"
              height="64"
              rx="4"
              fill="#C3846E"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            <line x1="27" y1="-26" x2="39" y2="-26" stroke="#F6EFE4" strokeWidth="2" strokeLinecap="round" />
            <rect
              x="46"
              y="-52"
              width="24"
              height="76"
              rx="4"
              fill="#869983"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            <line x1="51" y1="-34" x2="65" y2="-34" stroke="#F6EFE4" strokeWidth="2" strokeLinecap="round" />
            <rect
              x="74"
              y="-34"
              width="20"
              height="58"
              rx="4"
              transform="rotate(9 74 24)"
              fill="#D4B584"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            {/* Small stoneware bud vase + dried chamomile */}
            <g transform="translate(148, -30)">
              <path
                d="M 8 10 Q 5 -12 -6 -22"
                fill="none"
                stroke="#768468"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <path
                d="M 11 10 Q 16 -16 24 -28"
                fill="none"
                stroke="#768468"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
              <circle cx="-6" cy="-22" r="4.5" fill="#FBF6EC" />
              <circle cx="-6" cy="-22" r="2" fill="#E0B45A" />
              <circle cx="24" cy="-28" r="4.8" fill="#FBF6EC" />
              <circle cx="24" cy="-28" r="2.1" fill="#E0B45A" />
              <path
                d="M 4 12 C 4 12 0 28 0 38 C 0 48 22 48 22 38 C 22 28 18 12 18 12 Z"
                fill="#EDE2D2"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <ellipse cx="11" cy="12" rx="7" ry="2.4" fill="#D5C6B2" stroke={inkStroke} strokeWidth="1.8" />
            </g>
            {/* Floating wood shelf plank */}
            <rect
              x="0"
              y="22"
              width="204"
              height="14"
              rx="6"
              fill="#B38962"
              stroke={inkStroke}
              strokeWidth="2.3"
            />
          </g>

          {/* ===================== INTERACTIVE: ARCHED WINDOW ===================== */}
          <g
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label={`Window: currently ${windowMood === "sunny" ? "Sunny Day" : windowMood === "rainy" ? "Rainy Afternoon" : "Cozy Night"}. Click to cycle weather.`}
            onClick={onToggleWindow}
            onKeyDown={(e) => handleKeyDown(e, onToggleWindow)}
            onPointerEnter={(e) => onHoverTarget("window", e)}
            onPointerMove={(e) => onMoveTarget("window", e)}
            onPointerLeave={onLeaveTarget}
          >
            {/* Subtle arch shadow on wall */}
            <path
              d="M 530 436 L 530 272 A 196 184 0 0 1 922 272 L 922 436 Z"
              fill="#4E3B2E"
              opacity="0.16"
              transform="translate(8, 10)"
            />

            {/* Outer wooden arched casing */}
            <path
              d="M 526 432 L 526 266 A 194 180 0 0 1 914 266 L 914 432 Z"
              fill="#AE835D"
              stroke={inkStroke}
              strokeWidth="3.2"
            />
            <path
              d="M 538 424 L 538 267 A 182 169 0 0 1 902 267 L 902 424 Z"
              fill="#CCA882"
              stroke={inkStroke}
              strokeWidth="2.1"
            />

            {/* Sky & weather inside glass */}
            <g clipPath="url(#windowGlassClip)">
              <rect
                x="540"
                y="98"
                width="360"
                height="332"
                fill="url(#skySunny)"
                className="ambient-transition"
                style={{ opacity: isSunny ? 1 : 0 }}
              />
              <rect
                x="540"
                y="98"
                width="360"
                height="332"
                fill="url(#skyRainy)"
                className="ambient-transition"
                style={{ opacity: isRainy ? 1 : 0 }}
              />
              <rect
                x="540"
                y="98"
                width="360"
                height="332"
                fill="url(#skyNight)"
                className="ambient-transition"
                style={{ opacity: isNight ? 1 : 0 }}
              />

              {/* SUNNY LAYER */}
              <g className="ambient-transition" style={{ opacity: isSunny ? 1 : 0 }}>
                <circle
                  cx="642"
                  cy="192"
                  r="66"
                  fill="url(#sunHalo)"
                  className="sun-halo-pulse"
                />
                <circle cx="642" cy="192" r="28" fill="#FFF1BA" />

                <g className="cloud-drift-slow" fill="#FFFDF8" opacity="0.92">
                  <ellipse cx="772" cy="202" rx="44" ry="18" />
                  <circle cx="748" cy="194" r="20" />
                  <circle cx="778" cy="186" r="24" />
                  <circle cx="804" cy="198" r="16" />
                </g>
                <g className="cloud-drift-medium" fill="#FFF9EE" opacity="0.82">
                  <ellipse cx="646" cy="264" rx="34" ry="13" />
                  <circle cx="628" cy="257" r="14" />
                  <circle cx="652" cy="252" r="17" />
                  <circle cx="672" cy="261" r="12" />
                </g>

                <path
                  d="M 520 356 Q 635 316 742 356 T 930 344 L 930 434 L 520 434 Z"
                  fill="#B4C4A1"
                />
                <path
                  d="M 520 380 Q 655 344 790 382 T 930 368 L 930 434 L 520 434 Z"
                  fill="#94AA7F"
                />
              </g>

              {/* RAINY LAYER */}
              <g className="ambient-transition" style={{ opacity: isRainy ? 1 : 0 }}>
                <g className="cloud-drift-slow" fill="#BCC8D1" opacity="0.72">
                  <ellipse cx="676" cy="176" rx="58" ry="22" />
                  <circle cx="642" cy="166" r="24" />
                  <circle cx="680" cy="156" r="28" />
                  <circle cx="718" cy="168" r="21" />
                </g>
                <g className="cloud-drift-medium" fill="#A6B5C0" opacity="0.65">
                  <ellipse cx="810" cy="218" rx="50" ry="18" />
                  <circle cx="786" cy="210" r="19" />
                  <circle cx="818" cy="204" r="22" />
                  <circle cx="844" cy="214" r="15" />
                </g>

                <path
                  d="M 520 356 Q 635 316 742 356 T 930 344 L 930 434 L 520 434 Z"
                  fill="#70848B"
                />
                <path
                  d="M 520 380 Q 655 344 790 382 T 930 368 L 930 434 L 520 434 Z"
                  fill="#5D7177"
                />

                {/* Falling rain streaks */}
                <g stroke="#E6F0F5" strokeWidth="1.7" strokeLinecap="round">
                  {RAIN_STREAKS.map((drop, i) => (
                    <line
                      key={i}
                      x1={drop.x}
                      y1={drop.y}
                      x2={drop.x - 9}
                      y2={drop.y + drop.len}
                      className="rain-streak"
                      style={{
                        animationDelay: drop.delay,
                        animationDuration: drop.dur,
                      }}
                    />
                  ))}
                </g>

                <g fill="#EAF3F7" opacity="0.58">
                  {GLASS_DROPLETS.map((d, i) => (
                    <circle key={i} cx={d.cx} cy={d.cy} r={d.r} />
                  ))}
                </g>
              </g>

              {/* NIGHT LAYER */}
              <g className="ambient-transition" style={{ opacity: isNight ? 1 : 0 }}>
                {STARS.map((s, i) => (
                  <circle
                    key={i}
                    cx={s.cx}
                    cy={s.cy}
                    r={s.r}
                    fill="#FFF7DE"
                    className="star-twinkle"
                    style={{
                      animationDelay: s.delay,
                      animationDuration: s.dur,
                    }}
                  />
                ))}

                <circle cx="776" cy="196" r="46" fill="url(#moonHalo)" />
                <circle cx="776" cy="196" r="21" fill="#FFF3C8" />
                <circle cx="786" cy="190" r="19" fill="#1D2444" />

                <path
                  d="M 520 356 Q 635 316 742 356 T 930 344 L 930 434 L 520 434 Z"
                  fill="#28314D"
                />
                <path
                  d="M 520 380 Q 655 344 790 382 T 930 368 L 930 434 L 520 434 Z"
                  fill="#1C2338"
                />

                {/* Tiny distant glowing cottage window */}
                <rect x="614" y="356" width="18" height="14" rx="2" fill="#161C2E" />
                <polygon points="611,356 623,347 635,356" fill="#121726" />
                <rect x="620" y="360" width="5" height="5" rx="1" fill="#FFD98B" />
              </g>

              {/* Subtle glass reflection */}
              <polygon
                points="558,424 612,102 642,102 586,424"
                fill="#FFFFFF"
                opacity={isNight ? "0.04" : "0.14"}
              />
              <polygon
                points="598,424 652,102 664,102 610,424"
                fill="#FFFFFF"
                opacity={isNight ? "0.03" : "0.08"}
              />
            </g>

            {/* Cream wooden window muntins */}
            <rect
              x="714"
              y="102"
              width="12"
              height="324"
              fill="#F1E5D6"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            <rect
              x="542"
              y="264"
              width="356"
              height="12"
              fill="#F1E5D6"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            <path
              d="M 544 422 L 544 268 A 176 164 0 0 1 896 268 L 896 422 Z"
              fill="none"
              stroke={inkStroke}
              strokeWidth="2.5"
            />

            {/* Sheer linen curtains softly tied */}
            <g className={isRainy ? "curtain-sway-left" : undefined}>
              <path
                d="M 516 116 L 568 116 C 566 206 544 274 522 332 L 542 440 L 502 440 C 504 336 502 222 516 116 Z"
                fill="#F7EFE2"
                opacity="0.93"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <path
                d="M 512 316 Q 528 322 536 314"
                fill="none"
                stroke="#81947C"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>
            <g className={isRainy ? "curtain-sway-right" : undefined}>
              <path
                d="M 924 116 L 872 116 C 874 206 896 274 918 332 L 898 440 L 938 440 C 936 336 938 222 924 116 Z"
                fill="#F7EFE2"
                opacity="0.93"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <path
                d="M 928 316 Q 912 322 904 314"
                fill="none"
                stroke="#81947C"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </g>

            {/* Thin wire cord for warm fairy lights draped along the inner arch */}
            <path
              d="M 544 268 Q 590 132 720 120 Q 850 132 896 268"
              fill="none"
              stroke={inkStroke}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.7"
            />

            {/* Rounded wooden windowsill */}
            <rect
              x="494"
              y="422"
              width="452"
              height="24"
              rx="10"
              fill="#C3986F"
              stroke={inkStroke}
              strokeWidth="2.7"
            />
            <line
              x1="508"
              y1="430"
              x2="932"
              y2="430"
              stroke="#DCBC98"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.62"
            />

            {/* Tiny windowsill potted trailing plant */}
            <g transform="translate(838, 376)">
              <g className="plant-sway">
                <path
                  d="M 28 42 Q 46 66 36 96"
                  fill="none"
                  stroke="#688065"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                <circle cx="38" cy="58" r="5" fill="#849E7F" />
                <circle cx="42" cy="74" r="4.5" fill="#738C6E" />
                <circle cx="36" cy="90" r="4" fill="#8AA285" />
              </g>
              <ellipse cx="14" cy="14" rx="12" ry="6.5" transform="rotate(-32 14 14)" fill="#859E80" stroke={inkStroke} strokeWidth="1.6" />
              <ellipse cx="30" cy="10" rx="11" ry="6" transform="rotate(24 30 10)" fill="#748E70" stroke={inkStroke} strokeWidth="1.6" />
              <ellipse cx="22" cy="4" rx="8" ry="12" fill="#93AC8E" stroke={inkStroke} strokeWidth="1.6" />
              <path
                d="M 6 20 L 38 20 L 34 46 L 10 46 Z"
                fill="#C47A61"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <rect
                x="3"
                y="14"
                width="38"
                height="8"
                rx="3"
                fill="#D08970"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
            </g>
          </g>

          {/* ===================== INTERACTIVE: SLEEPING CAT ON WINDOWSILL ===================== */}
          <g
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label="Sleeping cat on the windowsill. Click to pet."
            onClick={onPetCat}
            onKeyDown={(e) => handleKeyDown(e, onPetCat)}
            onPointerEnter={(e) => onHoverTarget("cat", e)}
            onPointerMove={(e) => onMoveTarget("cat", e)}
            onPointerLeave={onLeaveTarget}
            transform="translate(566, 376)"
          >
            {/* Subtle grounding shadow on sill */}
            <ellipse cx="44" cy="46" rx="40" ry="6.5" fill="#6F513B" opacity="0.28" />

            <g
              key={catStretchKey}
              className={catStretchKey > 0 ? "cat-stretch" : "cat-breathe"}
            >
              {/* Curled plump tabby body */}
              <path
                d="M 10 44 C 4 28 20 14 48 16 C 72 18 82 32 76 44 Z"
                fill="#D9A173"
                stroke={inkStroke}
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              {/* Soft warm stripes on back */}
              <path
                d="M 38 17 Q 36 25 40 31"
                fill="none"
                stroke="#B2784C"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M 50 18 Q 49 26 53 31"
                fill="none"
                stroke="#B2784C"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.72"
              />
              <path
                d="M 62 22 Q 61 28 64 33"
                fill="none"
                stroke="#B2784C"
                strokeWidth="2.6"
                strokeLinecap="round"
                opacity="0.65"
              />

              {/* Cozy curled tail tucked neatly across front */}
              <path
                d="M 73 41 C 85 38 82 47 64 46 C 48 45 34 45 24 44"
                fill="none"
                stroke={inkStroke}
                strokeWidth="9.5"
                strokeLinecap="round"
              />
              <path
                d="M 73 41 C 85 38 82 47 64 46 C 48 45 34 45 24 44"
                fill="none"
                stroke="#C98D5E"
                strokeWidth="5.4"
                strokeLinecap="round"
              />

              {/* Resting round head tucked left */}
              <ellipse
                cx="22"
                cy="34"
                rx="16"
                ry="13"
                fill="#DDA77A"
                stroke={inkStroke}
                strokeWidth="2.2"
              />
              {/* Cream cheek patch */}
              <ellipse cx="16" cy="39" rx="7.5" ry="4.5" fill="#F4DFC8" opacity="0.7" />

              {/* Tiny triangular ears */}
              <polygon
                points="11,24 13,13 21,21"
                fill="#DDA77A"
                stroke={inkStroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon
                points="23,21 29,12 32,23"
                fill="#DDA77A"
                stroke={inkStroke}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Soft inner ear pink */}
              <polygon points="14,22 14.5,16 18.5,20.5" fill="#E6AE9A" />

              {/* Peaceful closed smiling eyes & tiny nose */}
              <path
                d="M 13 33 Q 16 36 19 33"
                fill="none"
                stroke={inkStroke}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <path
                d="M 22 33 Q 25 36 28 33"
                fill="none"
                stroke={inkStroke}
                strokeWidth="1.7"
                strokeLinecap="round"
              />
              <circle cx="20.5" cy="37.5" r="1.4" fill="#B56E62" />
            </g>
          </g>

          {/* ===================== WOODEN DESK ===================== */}
          <g>
            <rect x="-60" y="794" width="1560" height="140" fill="url(#deskUnderGrad)" />
            <rect x="-60" y="586" width="1560" height="184" fill="url(#deskTopGrad)" />
            <line
              x1="-60"
              y1="586"
              x2="1500"
              y2="586"
              stroke={inkStroke}
              strokeWidth="2.9"
            />

            {/* Soft wood grain lines */}
            <g stroke="#9F744B" strokeWidth="2" strokeLinecap="round" opacity="0.42" fill="none">
              <path d="M 60 622 Q 220 618 390 626" />
              <path d="M 520 608 Q 710 614 910 608" />
              <path d="M 1020 616 Q 1210 622 1380 614" />
              <path d="M 140 726 Q 310 732 490 724" />
              <path d="M 960 718 Q 1140 726 1350 718" />
              <path d="M 300 750 Q 450 744 580 752" />
            </g>

            {/* Rounded thick front lip */}
            <rect
              x="-60"
              y="768"
              width="1560"
              height="34"
              fill="url(#deskEdgeGrad)"
              stroke={inkStroke}
              strokeWidth="2.6"
            />
            <line
              x1="-60"
              y1="775"
              x2="1500"
              y2="775"
              stroke="#C9A076"
              strokeWidth="2"
              opacity="0.38"
            />
          </g>

          {/* ===================== LIVED-IN DETAIL: SMALL STACK OF BOOKS & COASTER ===================== */}
          <g transform="translate(656, 610)">
            {/* Subtle grounding shadow */}
            <ellipse cx="64" cy="40" rx="68" ry="12" fill="#6D4B34" opacity="0.24" />

            {/* Extra round cork coaster peeking left */}
            <ellipse
              cx="-18"
              cy="38"
              rx="20"
              ry="7"
              fill="#B98D61"
              stroke={inkStroke}
              strokeWidth="1.9"
            />
            <ellipse
              cx="-18"
              cy="36"
              rx="15"
              ry="4.8"
              fill="#CFA77C"
              stroke="#9D7249"
              strokeWidth="1"
            />

            {/* Bottom clothbound book (muted slate blue) */}
            <rect
              x="0"
              y="18"
              width="118"
              height="20"
              rx="5"
              fill="#7A8B95"
              stroke={inkStroke}
              strokeWidth="2.2"
            />
            <rect x="6" y="22" width="102" height="12" rx="2" fill="#F2E7D5" />
            <line x1="12" y1="26" x2="100" y2="26" stroke="#CFC2AE" strokeWidth="1.2" />
            <line x1="12" y1="30" x2="100" y2="30" stroke="#CFC2AE" strokeWidth="1.2" />
            {/* Spine band */}
            <path d="M 106 18 L 114 18 A 4 4 0 0 1 118 22 L 118 34 A 4 4 0 0 1 114 38 L 106 38 Z" fill="#687A84" />

            {/* Top smaller book (warm mustard-linen) */}
            <g transform="translate(8, -1) rotate(-3 50 10)">
              <rect
                x="0"
                y="2"
                width="98"
                height="18"
                rx="4.5"
                fill="#C99B62"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <rect x="6" y="6" width="84" height="10" rx="2" fill="#F7EEDE" />
              <line x1="12" y1="11" x2="82" y2="11" stroke="#D5C8B5" strokeWidth="1.2" />
              {/* Tiny bookmark peeking */}
              <polygon points="28,18 34,18 36,28 31,24 26,28" fill="#C97A63" stroke={inkStroke} strokeWidth="1.2" />
            </g>
          </g>

          {/* ===================== INTERACTIVE: DESK LAMP (LEFT, moved closer) ===================== */}
          <g
            transform="translate(62, 0)"
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label={`Desk lamp: ${lampLevel === 0 ? "Off" : lampLevel === 1 ? "Soft Warm" : "Bright"}. Click to cycle brightness.`}
            onClick={onToggleLamp}
            onKeyDown={(e) => handleKeyDown(e, onToggleLamp)}
            onPointerEnter={(e) => onHoverTarget("lamp", e)}
            onPointerMove={(e) => onMoveTarget("lamp", e)}
            onPointerLeave={onLeaveTarget}
          >
            {/* Grounding shadow */}
            <ellipse cx="268" cy="656" rx="68" ry="17" fill="#6E4C34" opacity="0.28" />

            {/* Weighted rounded brass base */}
            <ellipse
              cx="266"
              cy="649"
              rx="56"
              ry="16"
              fill="#C69A5D"
              stroke={inkStroke}
              strokeWidth="2.5"
            />
            <ellipse
              cx="266"
              cy="642"
              rx="52"
              ry="13"
              fill="#D8B173"
              stroke={inkStroke}
              strokeWidth="2.1"
            />
            <path
              d="M 248 640 C 248 628 274 628 274 640"
              fill="#C19559"
              stroke={inkStroke}
              strokeWidth="2"
            />

            {/* Graceful curved gooseneck arm */}
            <path
              d="M 261 632 C 254 550 218 486 248 430 C 266 396 312 396 322 426"
              fill="none"
              stroke={inkStroke}
              strokeWidth="12.5"
              strokeLinecap="round"
            />
            <path
              d="M 261 632 C 254 550 218 486 248 430 C 266 396 312 396 322 426"
              fill="none"
              stroke="#D8B173"
              strokeWidth="7"
              strokeLinecap="round"
            />

            {/* Pull-chain with tiny acorn finial */}
            <g key={pullChainKey} className={pullChainKey > 0 ? "pull-chain-tug" : undefined}>
              <line
                x1="296"
                y1="482"
                x2="296"
                y2="546"
                stroke={inkStroke}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="296"
                cy="550"
                r="5.5"
                fill="#D8B173"
                stroke={inkStroke}
                strokeWidth="1.9"
              />
            </g>

            {/* Shade inner opening + warm glowing bulb */}
            <ellipse
              cx="326"
              cy="486"
              rx="62"
              ry="16"
              fill={lampLevel === 0 ? "#857C72" : "url(#lampShadeInner)"}
              stroke={inkStroke}
              strokeWidth="2.5"
              className="lamp-transition"
            />
            <circle
              cx="326"
              cy="488"
              r={lampLevel === 2 ? 15.5 : 13}
              fill={
                lampLevel === 0
                  ? "#DCD3C5"
                  : lampLevel === 1
                    ? "#FFE8A8"
                    : "#FFF8DC"
              }
              stroke={inkStroke}
              strokeWidth="1.9"
              className="lamp-transition"
            />

            {/* Cottagecore scalloped sage-green shade */}
            <path
              d="M 294 428 Q 326 418 358 428 L 388 482 Q 368 494 348 488 Q 326 498 304 488 Q 284 494 264 482 Z"
              fill={lampLevel === 0 ? "#7B8C7A" : lampLevel === 1 ? "#889E84" : "#96AE90"}
              stroke={inkStroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
              className="lamp-transition"
            />
            {/* Pleat lines */}
            <g stroke="#5B6E59" strokeWidth="1.6" opacity="0.5" strokeLinecap="round">
              <line x1="308" y1="428" x2="294" y2="484" />
              <line x1="326" y1="424" x2="326" y2="490" />
              <line x1="344" y1="428" x2="358" y2="484" />
            </g>
            {/* Brass finial cap */}
            <ellipse
              cx="326"
              cy="424"
              rx="16"
              ry="6"
              fill="#D8B173"
              stroke={inkStroke}
              strokeWidth="2"
            />
          </g>

          {/* ===================== INTERACTIVE: KETTLE & MUG (LEFT-CENTER, moved closer) ===================== */}
          <g
            transform="translate(28, 0)"
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label={`Kettle and mug: ${isSteaming ? "Steaming and simmering" : "Quiet and resting"}. Click to toggle steam.`}
            onClick={onToggleKettle}
            onKeyDown={(e) => handleKeyDown(e, onToggleKettle)}
            onPointerEnter={(e) => onHoverTarget("kettle", e)}
            onPointerMove={(e) => onMoveTarget("kettle", e)}
            onPointerLeave={onLeaveTarget}
          >
            {/* Soft woven oval linen placemat coaster */}
            <ellipse cx="496" cy="672" rx="116" ry="25" fill="#6D4B34" opacity="0.2" />
            <ellipse
              cx="494"
              cy="668"
              rx="112"
              ry="23"
              fill="#ECE1D0"
              stroke="#C1AF97"
              strokeWidth="2.1"
            />
            <ellipse
              cx="494"
              cy="668"
              rx="98"
              ry="17"
              fill="none"
              stroke="#CFC0AA"
              strokeWidth="1.6"
              strokeDasharray="4 5"
            />

            {/* Grounding shadows */}
            <ellipse cx="458" cy="660" rx="52" ry="12" fill="#826850" opacity="0.28" />
            <ellipse cx="556" cy="664" rx="28" ry="8" fill="#826850" opacity="0.24" />

            {/* Graceful curved pouring spout */}
            <path
              d="M 498 616 C 520 606 522 574 540 568 C 546 566 550 572 544 576 C 529 586 529 618 503 632 Z"
              fill="#C6755E"
              stroke={inkStroke}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Wooden arch handle */}
            <path
              d="M 412 590 C 402 528 508 528 498 590"
              fill="none"
              stroke={inkStroke}
              strokeWidth="10.8"
              strokeLinecap="round"
            />
            <path
              d="M 412 590 C 402 528 508 528 498 590"
              fill="none"
              stroke="#8B6346"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* Enamel rounded kettle body */}
            <path
              d="M 406 640 C 402 596 422 576 458 576 C 494 576 514 596 510 640 C 508 654 490 662 458 662 C 426 662 408 654 406 640 Z"
              fill="url(#kettleBodyGrad)"
              stroke={inkStroke}
              strokeWidth="2.7"
            />
            {/* Cream specular highlight */}
            <path
              d="M 424 624 Q 422 598 440 590"
              fill="none"
              stroke="#F5D3C4"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.65"
            />
            <path
              d="M 412 648 Q 458 660 504 648"
              fill="none"
              stroke="#844A39"
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
            />

            {/* Domed kettle lid */}
            <g className={isSteaming ? "kettle-lid-simmer" : undefined}>
              <ellipse
                cx="458"
                cy="579"
                rx="34"
                ry="9"
                fill="#B56650"
                stroke={inkStroke}
                strokeWidth="2.2"
              />
              <path
                d="M 428 577 Q 458 559 488 577"
                fill="#CF7E67"
                stroke={inkStroke}
                strokeWidth="2.2"
              />
              <circle
                cx="458"
                cy="562"
                r="7.5"
                fill="#8B6346"
                stroke={inkStroke}
                strokeWidth="2"
              />
            </g>

            {/* Cozy speckled ceramic mug */}
            <g transform="translate(534, 608)">
              <path
                d="M 44 16 C 60 14 60 40 44 38"
                fill="none"
                stroke={inkStroke}
                strokeWidth="6.8"
                strokeLinecap="round"
              />
              <path
                d="M 44 16 C 58 14 58 40 44 38"
                fill="none"
                stroke="#F4EDE2"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 4 10 L 46 10 L 43 44 C 42 52 34 56 25 56 C 16 56 8 52 7 44 Z"
                fill="#F4EDE2"
                stroke={inkStroke}
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <circle cx="14" cy="30" r="1.2" fill="#B7A089" />
              <circle cx="34" cy="38" r="1.1" fill="#B7A089" />
              <circle cx="24" cy="45" r="1.3" fill="#B7A089" />
              <ellipse
                cx="25"
                cy="10"
                rx="21"
                ry="6"
                fill="#9A5D3E"
                stroke={inkStroke}
                strokeWidth="2.1"
              />
              <path
                d="M 18 12 Q 11 10 11 26"
                fill="none"
                stroke={inkStroke}
                strokeWidth="1.2"
              />
              <rect
                x="6"
                y="26"
                width="10"
                height="12"
                rx="2"
                fill="#8EA288"
                stroke={inkStroke}
                strokeWidth="1.4"
              />
            </g>
          </g>

          {/* ===================== INTERACTIVE: OPEN NOTEBOOK (FRONT-CENTER) ===================== */}
          <g
            transform="translate(-14, 0)"
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label="Open notebook. Click to write a quiet thought or intention for the day."
            onClick={onOpenNotebook}
            onKeyDown={(e) => handleKeyDown(e, onOpenNotebook)}
            onPointerEnter={(e) => onHoverTarget("notebook", e)}
            onPointerMove={(e) => onMoveTarget("notebook", e)}
            onPointerLeave={onLeaveTarget}
          >
            {/* Grounding shadow */}
            <polygon
              points="622,684 912,684 944,764 590,764"
              fill="#5D3E2B"
              opacity="0.24"
              transform="translate(4, 6)"
            />

            {/* Outer clothbound cover */}
            <polygon
              points="626,668 908,668 940,756 594,756"
              fill="#889882"
              stroke={inkStroke}
              strokeWidth="2.7"
              strokeLinejoin="round"
            />

            {/* Left page */}
            <path
              d="M 636 664 C 680 658 726 660 767 669 L 767 748 C 722 738 666 739 606 746 Z"
              fill="#FAF3E6"
              stroke={inkStroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />

            {/* Right page */}
            <path
              d="M 898 664 C 854 658 808 660 767 669 L 767 748 C 812 738 868 739 928 746 Z"
              fill="#F5ECE0"
              stroke={inkStroke}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />

            {/* Center gutter shadow */}
            <path d="M 767 669 L 767 748" stroke="#C5B39E" strokeWidth="3" />
            <polygon points="752,666 767,669 767,748 748,743" fill="#D5C6B3" opacity="0.38" />

            {/* Subtle ruled lines */}
            <g stroke="#D9CCB9" strokeWidth="1.2" opacity="0.88">
              <line x1="646" y1="684" x2="746" y2="686" />
              <line x1="640" y1="699" x2="746" y2="701" />
              <line x1="634" y1="714" x2="746" y2="716" />
              <line x1="628" y1="729" x2="746" y2="731" />
              <line x1="786" y1="686" x2="886" y2="684" />
              <line x1="786" y1="701" x2="892" y2="699" />
              <line x1="786" y1="716" x2="898" y2="714" />
              <line x1="786" y1="731" x2="904" y2="729" />
            </g>

            {/* Bookmark ribbon peeking out bottom */}
            <path
              d="M 765 748 L 761 776 L 769 770 L 777 777 L 772 748 Z"
              fill="#C6755E"
              stroke={inkStroke}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />

            {/* Subtle corner lift on hover */}
            <polygon
              points="906,743 928,746 922,728"
              fill="#EADFCF"
              stroke={inkStroke}
              strokeWidth="1.5"
              className="notebook-page-corner"
            />

            {/* Decorative botanical doodle on right page */}
            <g opacity="0.52" stroke="#9F8B75" strokeWidth="1.3" fill="none">
              <path d="M 822 686 Q 832 678 842 686" strokeLinecap="round" />
              <circle cx="832" cy="681" r="1.5" fill="#9F8B75" />
            </g>

            {/* Fountain pen resting diagonally beside notebook */}
            <g transform="translate(866, 706) rotate(-18)">
              <rect
                x="0"
                y="0"
                width="76"
                height="8"
                rx="4"
                fill="#75553E"
                stroke={inkStroke}
                strokeWidth="1.7"
              />
              <rect x="42" y="0" width="8" height="8" fill="#D8B173" />
              <polygon
                points="76,1 89,4 76,7"
                fill="#E0BF80"
                stroke={inkStroke}
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* ===================== INTERACTIVE: VINYL PLAYER / RADIO (RIGHT, moved closer) ===================== */}
          <g
            transform="translate(-62, 0)"
            className={hotspotClass}
            role="button"
            tabIndex={0}
            aria-label={`Vinyl record player: ${isVinylPlaying ? "Playing" : "Paused"}. Click to ${isVinylPlaying ? "pause" : "play"}.`}
            onClick={onToggleVinyl}
            onKeyDown={(e) => handleKeyDown(e, onToggleVinyl)}
            onPointerEnter={(e) => onHoverTarget("vinyl", e)}
            onPointerMove={(e) => onMoveTarget("vinyl", e)}
            onPointerLeave={onLeaveTarget}
          >
            {/* Grounding shadow */}
            <ellipse cx="1096" cy="666" rx="146" ry="20" fill="#5D3E2B" opacity="0.26" />

            {/* Tapered wooden feet */}
            <rect x="974" y="654" width="12" height="12" rx="3" fill="#694B36" stroke={inkStroke} strokeWidth="2.1" />
            <rect x="1206" y="654" width="12" height="12" rx="3" fill="#694B36" stroke={inkStroke} strokeWidth="2.1" />

            {/* Main walnut wood plinth */}
            <rect
              x="948"
              y="610"
              width="296"
              height="48"
              rx="12"
              fill="#986D4A"
              stroke={inkStroke}
              strokeWidth="2.7"
            />

            {/* Top deck surface */}
            <polygon
              points="978,520 1214,520 1244,616 948,616"
              fill="#B48860"
              stroke={inkStroke}
              strokeWidth="2.7"
              strokeLinejoin="round"
            />

            {/* Speaker louver slats */}
            <g stroke="#654630" strokeWidth="3" strokeLinecap="round" opacity="0.72">
              <line x1="1146" y1="628" x2="1222" y2="628" />
              <line x1="1146" y1="636" x2="1222" y2="636" />
              <line x1="1146" y1="644" x2="1222" y2="644" />
            </g>

            {/* Brass knobs & LED */}
            <circle cx="982" cy="636" r="9" fill="#D8B173" stroke={inkStroke} strokeWidth="2" />
            <line x1="982" y1="629" x2="982" y2="635" stroke={inkStroke} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="1010" cy="636" r="7" fill="#C69A5D" stroke={inkStroke} strokeWidth="1.9" />
            <circle
              cx="1038"
              cy="636"
              r="4.2"
              fill={isVinylPlaying ? "#FFE091" : "#6B5748"}
              stroke={inkStroke}
              strokeWidth="1.5"
              className="lamp-transition"
            />

            {/* Perspective platter + spinning vinyl record */}
            <g transform="translate(1068, 566) scale(1, 0.44)">
              <circle cx="0" cy="4" r="91" fill="#78573F" stroke={inkStroke} strokeWidth="3.6" />
              <g
                className={
                  isVinylPlaying ? "vinyl-spin" : "vinyl-spin vinyl-spin-paused"
                }
              >
                <circle cx="0" cy="0" r="86" fill="#322E2C" stroke="#1E1B1A" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="76" fill="none" stroke="#4D4845" strokeWidth="1.4" />
                <circle cx="0" cy="0" r="66" fill="none" stroke="#4A4542" strokeWidth="1.2" />
                <circle cx="0" cy="0" r="56" fill="none" stroke="#4D4845" strokeWidth="1.4" />
                <circle cx="0" cy="0" r="46" fill="none" stroke="#4A4542" strokeWidth="1.2" />
                <path d="M 0 0 L 72 -44 A 84 84 0 0 1 84 0 Z" fill="#FFFFFF" opacity="0.1" />
                <path d="M 0 0 L -72 44 A 84 84 0 0 1 -84 0 Z" fill="#FFFFFF" opacity="0.1" />
                <circle cx="0" cy="0" r="29" fill="#C6755E" stroke="#F5EFE5" strokeWidth="3" />
                <path d="M -22 -4 A 22 22 0 0 1 22 -4 Z" fill="#F4E7D4" />
                <circle cx="0" cy="0" r="6" fill="#322E2C" />
              </g>
              <circle cx="0" cy="0" r="3.6" fill="#E3BE82" />
            </g>

            {/* Pivoting tonearm */}
            <g
              style={{
                transformBox: "view-box",
                transformOrigin: "1186px 538px",
                transform: isVinylPlaying ? "rotate(36deg)" : "rotate(0deg)",
                transition: "transform 720ms cubic-bezier(0.34, 1.26, 0.64, 1)",
              }}
            >
              <ellipse cx="1186" cy="538" rx="15" ry="10" fill="#C69D63" stroke={inkStroke} strokeWidth="2.2" />
              <circle cx="1186" cy="536" r="6" fill="#E0BA7C" stroke={inkStroke} strokeWidth="1.8" />
              <line x1="1186" y1="538" x2="1174" y2="594" stroke={inkStroke} strokeWidth="6" strokeLinecap="round" />
              <line x1="1186" y1="538" x2="1174" y2="594" stroke="#E4CBA3" strokeWidth="3" strokeLinecap="round" />
              <rect
                x="1167"
                y="590"
                width="12"
                height="16"
                rx="3"
                transform="rotate(14 1173 598)"
                fill="#523D30"
                stroke={inkStroke}
                strokeWidth="1.6"
              />
            </g>
          </g>
        </g>

        {/* ===================== CRISP UNFILTERED LAYER: TEXT, STEAM, GLOWS & LIGHTS ===================== */}

        {/* Sunbeam light shafts on Sunny Day */}
        <g
          className="ambient-transition pointer-events-none"
          style={{ opacity: isSunny ? 1 : 0 }}
        >
          <polygon points="550,275 890,275 1130,665 650,665" fill="url(#sunbeamGrad)" />
        </g>

        {/* Handwritten Caveat preview on the open notebook left page (kept crisp outside wobble filter) */}
        <g transform="translate(-14, 0)" className="pointer-events-none">
          {noteLines.length > 0 ? (
            <text
              x="694"
              y="686"
              textAnchor="middle"
              fill="#4E3B2E"
              style={{
                fontFamily: "var(--font-caveat), cursive",
                fontSize: "16px",
                fontWeight: 500,
              }}
            >
              {noteLines.map((line, i) => (
                <tspan key={i} x={690 - i * 3} dy={i === 0 ? 0 : 15.5}>
                  {line}
                </tspan>
              ))}
            </text>
          ) : (
            <text
              x="694"
              y="701"
              textAnchor="middle"
              fill="#A8927E"
              style={{
                fontFamily: "var(--font-caveat), cursive",
                fontSize: "16px",
                fontWeight: 400,
              }}
            >
              a quiet line…
            </text>
          )}
        </g>

        {/* Warm fairy light bulbs & soft radial halos along the window arch */}
        <g
          className="ambient-transition pointer-events-none"
          style={{ opacity: fairyOpacity }}
        >
          {FAIRY_LIGHTS.map((bulb, i) => (
            <g
              key={i}
              className="fairy-bulb"
              style={{
                animationDelay: bulb.delay,
                animationDuration: bulb.dur,
              }}
            >
              <circle cx={bulb.x} cy={bulb.y} r="17" fill="url(#fairyHalo)" />
              <circle cx={bulb.x} cy={bulb.y} r="3.4" fill="#FFF3C6" />
              <circle cx={bulb.x} cy={bulb.y} r="1.8" fill="#FFFFFF" opacity="0.85" />
            </g>
          ))}
        </g>

        {/* Animated steam curls (kept soft & silky outside wobble filter) */}
        {isSteaming && (
          <g transform="translate(28, 0)" fill="none" strokeLinecap="round" className="pointer-events-none">
            <path
              d="M 544 562 C 538 548 552 536 544 522 C 538 511 549 500 544 490"
              stroke="#FFFBF5"
              strokeWidth="3.2"
              className="steam-curl"
              style={{ animationDuration: "3.2s", animationDelay: "0s" }}
            />
            <path
              d="M 550 564 C 558 550 544 538 554 524 C 561 514 550 502 556 492"
              stroke="#FFFBF5"
              strokeWidth="2.4"
              className="steam-curl"
              style={{ animationDuration: "3.7s", animationDelay: "1.1s" }}
            />
            <path
              d="M 542 560 C 532 544 548 532 538 516"
              stroke="#FFF6E8"
              strokeWidth="2.2"
              className="steam-curl"
              style={{ animationDuration: "2.9s", animationDelay: "2.1s" }}
            />
            <path
              d="M 556 604 C 550 590 564 580 556 568"
              stroke="#FFFBF5"
              strokeWidth="2.5"
              className="steam-curl"
              style={{ animationDuration: "3.4s", animationDelay: "0.5s" }}
            />
            <path
              d="M 564 606 C 572 592 558 582 568 570"
              stroke="#FFFBF5"
              strokeWidth="2"
              className="steam-curl"
              style={{ animationDuration: "3.9s", animationDelay: "1.8s" }}
            />
          </g>
        )}

        {/* Tiny floating sleep "z" or "purr" near the windowsill cat */}
        <g className="pointer-events-none" style={{ fontFamily: "var(--font-caveat), cursive" }}>
          <text
            x="576"
            y="376"
            fontSize="16"
            fill={isNight ? "#FBE6B7" : "#6D5646"}
            className="cat-zzz"
            style={{ animationDuration: "3.6s", animationDelay: "0s" }}
          >
            {isCatPurring ? "purr~" : "z"}
          </text>
          <text
            x="590"
            y="366"
            fontSize="13"
            fill={isNight ? "#FBE6B7" : "#6D5646"}
            className="cat-zzz"
            style={{ animationDuration: "4.1s", animationDelay: "1.6s" }}
          >
            {isCatPurring ? "♥" : "z"}
          </text>
        </g>

        {/* Floating minimal music notes when vinyl plays */}
        {isVinylPlaying && (
          <g className="pointer-events-none">
            {MUSIC_NOTES.map((note, i) => (
              <text
                key={i}
                x={note.x}
                y={note.y}
                fontSize={note.size}
                fill={isNight ? "#FBE3A9" : "#6D5543"}
                fontFamily="Georgia, serif"
                className="music-note"
                style={{
                  animationDuration: note.dur,
                  animationDelay: note.delay,
                }}
              >
                {note.glyph}
              </text>
            ))}
          </g>
        )}

        {/* Vinyl power LED soft halo */}
        {isVinylPlaying && (
          <circle
            cx="976"
            cy="636"
            r="10"
            fill="#FFD678"
            opacity="0.52"
            className="pointer-events-none"
          />
        )}

        {/* ===================== LAYERED AMBIENT & LAMP LIGHTING OVERLAY ===================== */}
        {/* Rainy cool moody wash */}
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="980"
          fill="#556A7E"
          mask="url(#ambientLampMask)"
          className="ambient-transition pointer-events-none"
          style={{
            opacity: isRainy ? rainyOverlayOpacity : 0,
            mixBlendMode: "multiply",
          }}
        />

        {/* Cozy night twilight wash */}
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="980"
          fill="#181C38"
          mask="url(#ambientLampMask)"
          className="ambient-transition pointer-events-none"
          style={{
            opacity: isNight ? nightOverlayOpacity : 0,
            mixBlendMode: "multiply",
          }}
        />

        {/* Lamp Glow Layer 1: Wide warm ambient wash across desk, kettle, books & left wall */}
        <ellipse
          cx="448"
          cy="590"
          rx={lampLevel === 2 ? 520 : 390}
          ry={lampLevel === 2 ? 320 : 240}
          fill="url(#lampWideWash)"
          className="lamp-transition lamp-glow-breath pointer-events-none"
          style={{
            opacity: lampLevel === 0 ? 0 : isNight ? 0.85 : isRainy ? 0.65 : 0.42,
            mixBlendMode: "screen",
          }}
        />

        {/* Lamp Glow Layer 2: Warm golden pool spilled across desk surface & nearby objects */}
        <ellipse
          cx="488"
          cy="666"
          rx={lampLevel === 2 ? 360 : 265}
          ry={lampLevel === 2 ? 128 : 96}
          fill="url(#lampDeskPool)"
          className="lamp-transition lamp-glow-breath pointer-events-none"
          style={{
            opacity: deskPoolOpacity,
            mixBlendMode: "screen",
          }}
        />

        {/* Lamp Glow Layer 3: Intense soft halo right beneath the shade */}
        <circle
          cx="388"
          cy="496"
          r={lampLevel === 2 ? 210 : 155}
          fill="url(#lampAuraGrad)"
          className="lamp-transition lamp-glow-breath pointer-events-none"
          style={{
            opacity: lampGlowOpacity * 0.72,
            mixBlendMode: "screen",
          }}
        />

        {/* Cozy storybook vignette */}
        <rect
          x="-60"
          y="-40"
          width="1560"
          height="980"
          fill="url(#roomVignette)"
          className="pointer-events-none"
        />
      </svg>

      {/* Subtle full-viewport cotton paper-grain noise overlay (~0.05 opacity) */}
      <svg
        className="pointer-events-none fixed inset-0 z-20 h-full w-full"
        aria-hidden="true"
        style={{ opacity: isNight ? 0.065 : 0.052, mixBlendMode: "multiply" }}
      >
        <filter id="paperGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
      </svg>

      {/* Tiny quiet corner wordmark */}
      <div
        className={`pointer-events-none fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-4 z-30 text-[16px] tracking-[0.04em] transition-opacity duration-500 sm:left-6 ${
          isUiHidden ? "opacity-0" : "opacity-65"
        } ${isNight ? "text-[#EFE5D5]" : "text-[#5D4738]"}`}
        style={{ fontFamily: "var(--font-caveat), cursive" }}
      >
        kettle &amp; rain
      </div>
    </div>
  );
}
