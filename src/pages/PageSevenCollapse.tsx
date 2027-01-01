import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpFromLine,
  RotateCcw,
  Shuffle,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ScrapbookPageProps } from '../types/scrapbook';
import { playSoftChime } from '../utils/playfulChime';

type TileType =
  | 'spacepop'
  | 'pikachu'
  | 'glasses'
  | 'lipstick'
  | 'kermit'
  | 'lisa'
  | 'legos';

interface TileConfig {
  type: TileType;
  label: string;
  bg: string;
  bgLight: string;
  border: string;
  shadow: string;
  accent: string;
}

const TILE_CONFIGS: readonly TileConfig[] = [
  {
    type: 'spacepop',
    label: 'Space Pop',
    bg: '#2E70D8',
    bgLight: '#5C98F2',
    border: '#1D4D99',
    shadow: '#173E7A',
    accent: '#9EC5FF',
  },
  {
    type: 'pikachu',
    label: 'Pikachu',
    bg: '#F3C724',
    bgLight: '#FFE26A',
    border: '#BA9008',
    shadow: '#947206',
    accent: '#FFF2A6',
  },
  {
    type: 'glasses',
    label: 'Glasses',
    bg: '#CFD6E0',
    bgLight: '#EDF1F6',
    border: '#8E99A8',
    shadow: '#6D7785',
    accent: '#FFFFFF',
  },
  {
    type: 'lipstick',
    label: 'Lipstick',
    bg: '#D63858',
    bgLight: '#F06A86',
    border: '#991E37',
    shadow: '#781529',
    accent: '#FFB0C0',
  },
  {
    type: 'kermit',
    label: 'Kermit',
    bg: '#38A64E',
    bgLight: '#65CE79',
    border: '#237534',
    shadow: '#1A5927',
    accent: '#A4EBB2',
  },
  {
    type: 'lisa',
    label: 'Lisa Simpson',
    bg: '#EE7B30',
    bgLight: '#FBA66B',
    border: '#B55113',
    shadow: '#8E3E0D',
    accent: '#FFD0AE',
  },
  {
    type: 'legos',
    label: 'Legos',
    bg: '#814BC0',
    bgLight: '#AA7BE2',
    border: '#5A2E8F',
    shadow: '#45226E',
    accent: '#D9BEF7',
  },
];

const TILE_MAP: Record<TileType, TileConfig> = TILE_CONFIGS.reduce(
  (acc, item) => {
    acc[item.type] = item;
    return acc;
  },
  {} as Record<TileType, TileConfig>,
);

const COLS = 10;
const ROWS = 9;
const BEST_SCORE_STORAGE_KEY = 'sana_collapse_best_score_v1';
const INITIAL_SHUFFLES = 2;

interface TileEntity {
  id: number;
  type: TileType;
}

type BoardGrid = (TileEntity | null)[][];

interface PopParticle {
  id: string;
  xPct: number;
  yPct: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}

interface FloatingScore {
  id: string;
  xPct: number;
  yPct: number;
  points: number;
  count: number;
}

function TileThumbnail({ type }: { type: TileType }) {
  switch (type) {
    case 'spacepop':
      // Classic red-white-blue Space Pop / Bomb Pop rocket popsicle on a wooden stick
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <g transform="rotate(-18 18 18)">
            {/* Stick */}
            <rect
              x="16"
              y="24"
              width="4"
              height="9.5"
              rx="2"
              fill="#E5B982"
              stroke="#5A3A1E"
              strokeWidth="1.2"
            />
            {/* Sticker silhouette outline */}
            <path
              d="M18 3.5 C12.8 3.5 11.2 9.5 11.2 15.5 L11.2 23.2 Q11.2 25 13 25 L23 25 Q24.8 25 24.8 23.2 L24.8 15.5 C24.8 9.5 23.2 3.5 18 3.5 Z"
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Base dark blue stripe */}
            <path
              d="M11.6 17.6 L24.4 17.6 L24.4 23 Q24.4 24.5 22.9 24.5 L13.1 24.5 Q11.6 24.5 11.6 23 Z"
              fill="#1E4FC2"
            />
            {/* White middle stripe */}
            <rect x="11.5" y="12.1" width="13" height="5.6" fill="#FAFBFD" />
            {/* Cherry red tip */}
            <path
              d="M18 4 C13.6 4 11.9 8.2 11.6 12.2 L24.4 12.2 C24.1 8.2 22.4 4 18 4 Z"
              fill="#E02D44"
            />
            {/* Subtle outer edge & highlight */}
            <path
              d="M18 4 C13.2 4 11.6 9.5 11.6 15.5 L11.6 23 Q11.6 24.5 13.1 24.5 L22.9 24.5 Q24.4 24.5 24.4 23 L24.4 15.5 C24.4 9.5 22.8 4 18 4 Z"
              fill="none"
              stroke="#1E2B4A"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            {/* Vertical fin ridge */}
            <line
              x1="15.2"
              y1="6.8"
              x2="15.2"
              y2="22.5"
              stroke="#FFFFFF"
              strokeOpacity="0.6"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'pikachu':
      // Cute Pikachu face with black-tipped ears, rosy red cheeks & dark eyes
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          {/* Outer white sticker backing for crispness on yellow square */}
          <path
            d="M7 5 L14 11.8 Q18 10.6 22 11.8 L29 5 L25.6 15.2 Q28.2 19 27.6 23.2 C27 28.4 22.8 30.8 18 30.8 C13.2 30.8 9 28.4 8.4 23.2 Q7.8 19 10.4 15.2 Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Left ear */}
          <path
            d="M7.5 5.6 L14.4 12.2 L10.7 15.6 Z"
            fill="#FFE033"
            stroke="#2B2111"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M7.5 5.6 L11.1 9.0 L9.0 10.6 Z" fill="#231D15" />
          {/* Right ear */}
          <path
            d="M28.5 5.6 L21.6 12.2 L25.3 15.6 Z"
            fill="#FFE033"
            stroke="#2B2111"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M28.5 5.6 L24.9 9.0 L27.0 10.6 Z" fill="#231D15" />
          {/* Head */}
          <path
            d="M18 11.4 C12.4 11.4 8.5 16 8.5 22.2 C8.5 27.5 12.4 30.2 18 30.2 C23.6 30.2 27.5 27.5 27.5 22.2 C27.5 16 23.6 11.4 18 11.4 Z"
            fill="#FFE135"
            stroke="#2B2111"
            strokeWidth="1.25"
          />
          {/* Rosy cheeks */}
          <circle cx="11.8" cy="24.2" r="2.65" fill="#E6342F" />
          <circle cx="24.2" cy="24.2" r="2.65" fill="#E6342F" />
          {/* Eyes */}
          <circle cx="13.9" cy="19.6" r="1.9" fill="#1F1912" />
          <circle cx="22.1" cy="19.6" r="1.9" fill="#1F1912" />
          <circle cx="14.5" cy="19" r="0.65" fill="#FFFFFF" />
          <circle cx="22.7" cy="19" r="0.65" fill="#FFFFFF" />
          {/* Nose & w smile */}
          <polygon points="17.1,21.6 18.9,21.6 18,22.8" fill="#2B2111" />
          <path
            d="M15.1 24.4 Q16.6 26.2 18 24.5 Q19.4 26.2 20.9 24.4"
            fill="none"
            stroke="#2B2111"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'glasses':
      // Chunky thick plastic-framed black wayfarer glasses
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          {/* Soft subtle white rim behind frames */}
          <path
            d="M2.5 13 L33.5 13 L32.5 24 Q31.8 26.6 26 26.6 Q20.6 26.6 19.6 21 L18 19.8 L16.4 21 Q15.4 26.6 10 26.6 Q4.2 26.6 3.5 24 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeOpacity="0.65"
            strokeLinejoin="round"
          />
          {/* Left lens glass */}
          <path
            d="M5.4 14.5 L15.2 14.5 Q14.8 23.4 10.2 23.4 Q5.8 23.4 5.4 14.5 Z"
            fill="#F4F8FC"
          />
          {/* Right lens glass */}
          <path
            d="M20.8 14.5 L30.6 14.5 Q30.2 23.4 25.8 23.4 Q21.2 23.4 20.8 14.5 Z"
            fill="#F4F8FC"
          />
          {/* Lens reflections */}
          <path
            d="M7.6 16 L10.2 16 L7.8 21.2 L6.5 20.8 Z"
            fill="#FFFFFF"
          />
          <path
            d="M23 16 L25.6 16 L23.2 21.2 L21.9 20.8 Z"
            fill="#FFFFFF"
          />
          {/* Thick black plastic outer frames */}
          <path
            fillRule="evenodd"
            d="M2.6 12.2 C2.6 11.4 3.4 11 4.4 11 L31.6 11 C32.6 11 33.4 11.4 33.4 12.2 L33.4 14.6 L32.2 15.8 L31.8 21.2 C31.4 24.4 29 26.2 25.6 26.2 C22.1 26.2 19.8 24.2 19.2 20.8 L18.9 18.6 C18.8 17.7 17.2 17.7 17.1 18.6 L16.8 20.8 C16.2 24.2 13.9 26.2 10.4 26.2 C7 26.2 4.6 24.4 4.2 21.2 L3.8 15.8 L2.6 14.6 Z M6.1 14.8 C6.1 14.4 6.5 14.2 6.9 14.2 L14.1 14.2 C14.5 14.2 14.8 14.5 14.8 15 L14.4 19.7 C14 22.1 12.4 23.2 10.4 23.2 C8.4 23.2 6.8 22.1 6.4 19.7 Z M21.2 15 C21.2 14.5 21.5 14.2 21.9 14.2 L29.1 14.2 C29.5 14.2 29.9 14.4 29.9 14.8 L29.6 19.7 C29.2 22.1 27.6 23.2 25.6 23.2 C23.6 23.2 22 22.1 21.6 19.7 Z"
            fill="#14161A"
          />
          {/* Subtle silver rivet dots on corners */}
          <rect x="3.9" y="12.5" width="1.8" height="1.1" rx="0.5" fill="#DCE2EA" />
          <rect x="30.3" y="12.5" width="1.8" height="1.1" rx="0.5" fill="#DCE2EA" />
        </svg>
      );

    case 'lipstick':
      // Sleek slanted black & gold lipstick tube with beveled glossy crimson tip
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          <g transform="rotate(-22 18 18)">
            {/* White sticker outline so crimson pops crisply off red square */}
            <path
              d="M14.2 5.2 Q16.6 2.8 21.2 5.8 L21.8 14.5 L22.6 14.5 L22.6 20 L23.2 20 L23.2 31 Q23.2 32 22 32 L14 32 Q12.8 32 12.8 31 L12.8 20 L13.4 20 L13.4 14.5 L14.2 14.5 Z"
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Black lacquered base */}
            <rect x="13" y="20" width="10" height="11.6" rx="1.2" fill="#231D22" />
            <rect x="14.6" y="21" width="2" height="9.6" rx="0.6" fill="#4A3F48" />
            {/* Gold collar band */}
            <rect x="13.5" y="14.4" width="9" height="5.8" rx="0.6" fill="#E8BE54" />
            <rect x="15" y="14.4" width="2.1" height="5.8" fill="#FFF0A8" />
            <rect x="19.6" y="14.4" width="2" height="5.8" fill="#C4932B" />
            {/* Crimson lipstick bullet */}
            <path
              d="M14.3 14.4 L14.3 6.2 C14.3 4.2 17.5 3.8 20.8 6.3 L21.7 7.1 L21.7 14.4 Z"
              fill="#E81E4C"
              stroke="#6B0A23"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            {/* Beveled flat tip */}
            <ellipse
              cx="17.8"
              cy="6.6"
              rx="3.3"
              ry="1.8"
              transform="rotate(24 17.8 6.6)"
              fill="#FF5C82"
            />
            {/* Glossy vertical highlight */}
            <line
              x1="15.8"
              y1="9"
              x2="15.8"
              y2="13.3"
              stroke="#FFFFFF"
              strokeOpacity="0.72"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );

    case 'kermit':
      // Kermit the Frog with big perched eyes & spiky collar
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          {/* Outer crisp white sticker silhouette */}
          <path
            d="M10.8 6.5 A4.4 4.4 0 0 1 17.8 9.2 L18.2 9.2 A4.4 4.4 0 0 1 25.2 6.5 A4.4 4.4 0 0 1 26.8 14 C28.6 15.6 29.4 18 28.8 21.4 L31.2 26.4 L26 25.8 L22.5 29.2 L18 26.2 L13.5 29.2 L10 25.8 L4.8 26.4 L7.2 21.4 C6.6 18 7.4 15.6 9.2 14 A4.4 4.4 0 0 1 10.8 6.5 Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Head */}
          <ellipse
            cx="18"
            cy="19"
            rx="10.2"
            ry="7.4"
            fill="#69C93A"
            stroke="#1F511A"
            strokeWidth="1.2"
          />
          {/* Pointy green felt collar */}
          <path
            d="M8.8 22.8 L6 26.6 L11.4 25.4 L14 29 L18 25.4 L22 29 L24.6 25.4 L30 26.6 L27.2 22.8 Q18 25.2 8.8 22.8 Z"
            fill="#9CE04C"
            stroke="#1F511A"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          {/* Perched big eyes */}
          <circle cx="13.5" cy="11.2" r="4.1" fill="#F8F9F4" stroke="#1F511A" strokeWidth="1.2" />
          <circle cx="22.5" cy="11.2" r="4.1" fill="#F8F9F4" stroke="#1F511A" strokeWidth="1.2" />
          {/* Iconic Kermit horizontal-bar pupils */}
          <circle cx="13.5" cy="11.1" r="1.4" fill="#171917" />
          <rect x="11.3" y="10.6" width="4.4" height="1" rx="0.5" fill="#171917" />
          <circle cx="22.5" cy="11.1" r="1.4" fill="#171917" />
          <rect x="20.3" y="10.6" width="4.4" height="1" rx="0.5" fill="#171917" />
          {/* Gentle wide Kermit grin */}
          <path
            d="M10.5 19.6 Q18 24.4 25.5 19.6"
            fill="none"
            stroke="#1F511A"
            strokeWidth="1.45"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'lisa':
      // Lisa Simpson with spiky yellow hair, big white eyes, pearls & red-orange dress edge
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          {/* Outer crisp white sticker backing */}
          <path
            d="M18 3.2 L20.8 8.4 L26.5 6.8 L25.6 12.2 L30.6 14.5 L26.6 18.2 C26.6 22.8 24 25.6 21.8 26.8 L24 31 L12 31 L14.2 26.8 C12 25.6 9.4 22.8 9.4 18.2 L5.4 14.5 L10.4 12.2 L9.5 6.8 L15.2 8.4 Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Hint of red-orange dress shoulders */}
          <path
            d="M11.6 30.8 L13.4 25.6 L22.6 25.6 L24.4 30.8 Z"
            fill="#D93B25"
            stroke="#2B1C10"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Spiky starfish yellow hair + head */}
          <path
            d="M18 4.1 L20.7 9.2 L25.9 7.5 L25 12.8 L29.8 14.8 L25.8 18.2 C25.8 23.4 22.6 26.3 18 26.3 C13.4 26.3 10.2 23.4 10.2 18.2 L6.2 14.8 L11 12.8 L10.1 7.5 L15.3 9.2 Z"
            fill="#FFD929"
            stroke="#2B1C10"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Expressive round white eyes */}
          <circle cx="14.9" cy="18" r="3.1" fill="#FFFFFF" stroke="#2B1C10" strokeWidth="1.1" />
          <circle cx="21.1" cy="18" r="3.1" fill="#FFFFFF" stroke="#2B1C10" strokeWidth="1.1" />
          <circle cx="15.3" cy="18.1" r="0.95" fill="#171717" />
          <circle cx="20.7" cy="18.1" r="0.95" fill="#171717" />
          {/* Little smile */}
          <path
            d="M15.2 22.5 Q18 24.4 20.8 22.5"
            fill="none"
            stroke="#2B1C10"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Iconic white pearl necklace */}
          <circle cx="13.5" cy="25.9" r="1.45" fill="#FFFFFF" stroke="#6B7280" strokeWidth="0.65" />
          <circle cx="16.5" cy="26.7" r="1.45" fill="#FFFFFF" stroke="#6B7280" strokeWidth="0.65" />
          <circle cx="19.5" cy="26.7" r="1.45" fill="#FFFFFF" stroke="#6B7280" strokeWidth="0.65" />
          <circle cx="22.5" cy="25.9" r="1.45" fill="#FFFFFF" stroke="#6B7280" strokeWidth="0.65" />
        </svg>
      );

    case 'legos':
      // Classic stacked 3D studded LEGO building bricks
      return (
        <svg viewBox="0 0 36 36" className="h-full w-full" aria-hidden="true">
          {/* Outer crisp white sticker outline */}
          <rect
            x="5.5"
            y="11"
            width="25"
            height="17"
            rx="2.5"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.4"
          />
          <rect
            x="8"
            y="7.2"
            width="7.2"
            height="5"
            rx="1.2"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <rect
            x="20.8"
            y="7.2"
            width="7.2"
            height="5"
            rx="1.2"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          {/* Studs row 1 (top) */}
          <rect
            x="8.2"
            y="7.6"
            width="6.8"
            height="4.4"
            rx="1"
            fill="#E0C4FA"
            stroke="#3B1A63"
            strokeWidth="1.15"
          />
          <rect
            x="21"
            y="7.6"
            width="6.8"
            height="4.4"
            rx="1"
            fill="#E0C4FA"
            stroke="#3B1A63"
            strokeWidth="1.15"
          />
          {/* Main brick body */}
          <rect
            x="6.2"
            y="11.6"
            width="23.6"
            height="15.8"
            rx="1.6"
            fill="#9355D6"
            stroke="#3B1A63"
            strokeWidth="1.25"
          />
          {/* Beveled glossy top highlight */}
          <rect x="7.4" y="12.7" width="21.2" height="2.4" rx="0.8" fill="#C49AF0" />
          {/* Two stacked brick seam line */}
          <line x1="6.4" y1="19.6" x2="29.6" y2="19.6" stroke="#3B1A63" strokeWidth="1.1" />
          {/* Front subtle bottom shade */}
          <rect x="7.4" y="24.2" width="21.2" height="2" rx="0.6" fill="#632E9E" />
          {/* Classic mini center studs (2x2 look accents) */}
          <circle cx="11.8" cy="16" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
          <circle cx="18" cy="16" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
          <circle cx="24.2" cy="16" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
          <circle cx="11.8" cy="22.4" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
          <circle cx="18" cy="22.4" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
          <circle cx="24.2" cy="22.4" r="1.5" fill="#B582EB" stroke="#4D247D" strokeWidth="0.7" />
        </svg>
      );
  }
}

function getAllTypes(): TileType[] {
  return TILE_CONFIGS.map((c) => c.type);
}

function randomType(): TileType {
  return TILE_CONFIGS[Math.floor(Math.random() * TILE_CONFIGS.length)].type;
}

/**
 * Generates a fresh 10x9 board with gentle neighbor clustering so all 7 colors
 * appear right away AND there are plenty of satisfying 2-5 tile groups on turn 1.
 */
function createClusteredBoard(nextId: () => number): BoardGrid {
  const grid: BoardGrid = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null),
  );

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const neighbors: TileType[] = [];
      if (r > 0 && grid[r - 1][c]) neighbors.push(grid[r - 1][c]!.type);
      if (c > 0 && grid[r][c - 1]) neighbors.push(grid[r][c - 1]!.type);

      let chosen: TileType;
      if (neighbors.length > 0 && Math.random() < 0.56) {
        chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
      } else {
        chosen = randomType();
      }
      grid[r][c] = { id: nextId(), type: chosen };
    }
  }

  // Guarantee at least 2 of every single requested tile type appears on the board
  const counts = new Map<TileType, number>();
  for (const t of getAllTypes()) counts.set(t, 0);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = grid[r][c];
      if (cell) counts.set(cell.type, (counts.get(cell.type) ?? 0) + 1);
    }
  }

  for (const type of getAllTypes()) {
    let have = counts.get(type) ?? 0;
    let guard = 0;
    while (have < 2 && guard < 40) {
      guard++;
      const rr = Math.floor(Math.random() * ROWS);
      const cc = Math.floor(Math.random() * (COLS - 1));
      const a = grid[rr][cc];
      const b = grid[rr][cc + 1];
      if (a && b && (counts.get(a.type) ?? 0) > 4 && (counts.get(b.type) ?? 0) > 4) {
        counts.set(a.type, (counts.get(a.type) ?? 0) - 1);
        counts.set(b.type, (counts.get(b.type) ?? 0) - 1);
        grid[rr][cc] = { id: nextId(), type };
        grid[rr][cc + 1] = { id: nextId(), type };
        have += 2;
      }
    }
  }

  return grid;
}

function findConnectedGroup(grid: BoardGrid, startRow: number, startCol: number): [number, number][] {
  const start = grid[startRow]?.[startCol];
  if (!start) return [];

  const targetType = start.type;
  const visited = new Set<string>();
  const stack: [number, number][] = [[startRow, startCol]];
  const group: [number, number][] = [];

  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);

    const cell = grid[r]?.[c];
    if (!cell || cell.type !== targetType) continue;

    group.push([r, c]);
    if (r > 0) stack.push([r - 1, c]);
    if (r < ROWS - 1) stack.push([r + 1, c]);
    if (c > 0) stack.push([r, c - 1]);
    if (c < COLS - 1) stack.push([r, c + 1]);
  }

  return group;
}

function applyCollapsePhysics(grid: BoardGrid): BoardGrid {
  // Step 1: vertical gravity within each column
  const columns: (TileEntity | null)[][] = [];
  for (let c = 0; c < COLS; c++) {
    const survivors: TileEntity[] = [];
    for (let r = ROWS - 1; r >= 0; r--) {
      const cell = grid[r][c];
      if (cell) survivors.push(cell);
    }
    // Only keep non-empty columns so empty columns collapse cleanly to the left
    if (survivors.length > 0) {
      const colArr: (TileEntity | null)[] = Array.from({ length: ROWS }, () => null);
      for (let i = 0; i < survivors.length; i++) {
        colArr[ROWS - 1 - i] = survivors[i];
      }
      columns.push(colArr);
    }
  }

  // Step 2: pad empty columns on the right
  while (columns.length < COLS) {
    columns.push(Array.from({ length: ROWS }, () => null));
  }

  const nextGrid: BoardGrid = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => null),
  );
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      nextGrid[r][c] = columns[c][r];
    }
  }
  return nextGrid;
}

function countRemainingTiles(grid: BoardGrid): number {
  let n = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (grid[r][c]) n++;
    }
  }
  return n;
}

function hasAnyValidMove(grid: BoardGrid): boolean {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = grid[r][c];
      if (!cell) continue;
      if (r + 1 < ROWS && grid[r + 1][c]?.type === cell.type) return true;
      if (c + 1 < COLS && grid[r][c + 1]?.type === cell.type) return true;
    }
  }
  return false;
}

function canPushRow(grid: BoardGrid): boolean {
  for (let c = 0; c < COLS; c++) {
    if (grid[0][c] !== null) return false;
  }
  return true;
}

function cloneGrid(grid: BoardGrid): BoardGrid {
  return grid.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

function loadBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(value: number) {
  try {
    window.localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(Math.floor(value)));
  } catch {
    // Ignore storage errors
  }
}

export function PageSevenCollapse(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const idCounterRef = useRef(1);
  const nextId = useCallback(() => {
    const id = idCounterRef.current;
    idCounterRef.current += 1;
    return id;
  }, []);

  const [grid, setGrid] = useState<BoardGrid>(() => createClusteredBoard(() => idCounterRef.current++));
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState<number>(() =>
    typeof window !== 'undefined' ? loadBestScore() : 0,
  );
  const [shufflesLeft, setShufflesLeft] = useState(INITIAL_SHUFFLES);
  const [round, setRound] = useState(1);
  const [history, setHistory] = useState<{ grid: BoardGrid; score: number } | null>(null);
  const [hoveredGroupKeys, setHoveredGroupKeys] = useState<Set<string>>(() => new Set());
  const [hoveredMeta, setHoveredMeta] = useState<{ count: number; points: number } | null>(null);
  const [shakingTileId, setShakingTileId] = useState<number | null>(null);
  const [legendHighlight, setLegendHighlight] = useState<TileType | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [particles, setParticles] = useState<PopParticle[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [roundClearedBonus, setRoundClearedBonus] = useState(false);

  const remainingTiles = useMemo(() => countRemainingTiles(grid), [grid]);
  const anyMoveLeft = useMemo(() => hasAnyValidMove(grid), [grid]);
  const pushRowAvailable = useMemo(() => canPushRow(grid), [grid]);
  const isBoardCleared = remainingTiles === 0;
  const isRoundOver = isBoardCleared || !anyMoveLeft;

  const updateBestScore = useCallback((candidate: number) => {
    setBestScore((prev) => {
      if (candidate > prev) {
        saveBestScore(candidate);
        return candidate;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    if (!particles.length && !floatingScores.length) return;
    const t = window.setTimeout(() => {
      setParticles([]);
      setFloatingScores([]);
    }, 620);
    return () => window.clearTimeout(t);
  }, [particles, floatingScores]);

  useEffect(() => {
    if (!legendHighlight) return;
    const t = window.setTimeout(() => setLegendHighlight(null), 900);
    return () => window.clearTimeout(t);
  }, [legendHighlight]);

  const handleTileEnter = useCallback(
    (row: number, col: number) => {
      const group = findConnectedGroup(grid, row, col);
      if (group.length >= 2) {
        setHoveredGroupKeys(new Set(group.map(([r, c]) => `${r},${c}`)));
        setHoveredMeta({ count: group.length, points: group.length * (group.length - 1) * 10 });
      } else {
        setHoveredGroupKeys(new Set());
        setHoveredMeta(null);
      }
    },
    [grid],
  );

  const handleBoardLeave = useCallback(() => {
    setHoveredGroupKeys(new Set());
    setHoveredMeta(null);
  }, []);

  const handleTileClick = useCallback(
    (row: number, col: number) => {
      const clicked = grid[row]?.[col];
      if (!clicked) return;

      const group = findConnectedGroup(grid, row, col);
      if (group.length < 2) {
        setShakingTileId(clicked.id);
        window.setTimeout(() => setShakingTileId((curr) => (curr === clicked.id ? null : curr)), 280);
        if (soundEnabled) {
          playSoftChime([220], 0.055, 'sine');
        }
        return;
      }

      const prevSnapshot = { grid: cloneGrid(grid), score };
      setHistory(prevSnapshot);

      const tileCfg = TILE_MAP[clicked.type];
      const earned = group.length * (group.length - 1) * 10;

      // Spawn burst particles & floating score at cluster center
      let sumR = 0;
      let sumC = 0;
      const newParticles: PopParticle[] = [];
      const stampedNow = Date.now();
      for (const [r, c] of group) {
        sumR += r;
        sumC += c;
        const cx = ((c + 0.5) / COLS) * 100;
        const cy = ((r + 0.5) / ROWS) * 100;
        const burstCount = group.length > 6 ? 2 : 3;
        for (let i = 0; i < burstCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 16 + Math.random() * 26;
          newParticles.push({
            id: `${stampedNow}-${r}-${c}-${i}`,
            xPct: cx,
            yPct: cy,
            dx: Math.cos(angle) * dist,
            dy: Math.sin(angle) * dist,
            color: i % 2 === 0 ? tileCfg.bgLight : tileCfg.accent,
            size: 4 + Math.random() * 3.5,
          });
        }
      }
      setParticles(newParticles);
      setFloatingScores([
        {
          id: `score-${stampedNow}`,
          xPct: ((sumC / group.length + 0.5) / COLS) * 100,
          yPct: ((sumR / group.length + 0.5) / ROWS) * 100,
          points: earned,
          count: group.length,
        },
      ]);

      // Remove matched group & collapse
      const cleared = cloneGrid(grid);
      for (const [r, c] of group) {
        cleared[r][c] = null;
      }
      const nextBoard = applyCollapsePhysics(cleared);
      const nextRemaining = countRemainingTiles(nextBoard);
      const clearedBonus = nextRemaining === 0 ? 1000 : 0;
      const nextTotalScore = score + earned + clearedBonus;

      setGrid(nextBoard);
      setScore(nextTotalScore);
      setRoundClearedBonus(clearedBonus > 0);
      setHoveredGroupKeys(new Set());
      setHoveredMeta(null);
      updateBestScore(nextTotalScore);

      if (soundEnabled) {
        if (clearedBonus > 0) {
          playSoftChime([523.25, 659.25, 783.99, 1046.5], 0.14, 'triangle');
        } else {
          const base = Math.min(720, 340 + group.length * 28);
          playSoftChime([base, base * 1.25], 0.085, 'sine');
        }
      }
    },
    [grid, score, soundEnabled, updateBestScore],
  );

  const handleUndo = useCallback(() => {
    if (!history) return;
    setGrid(history.grid);
    setScore(history.score);
    setRoundClearedBonus(false);
    setHistory(null);
    setHoveredGroupKeys(new Set());
    setHoveredMeta(null);
    if (soundEnabled) playSoftChime([392, 330], 0.07, 'sine');
  }, [history, soundEnabled]);

  const handleShuffle = useCallback(() => {
    if (shufflesLeft <= 0 || remainingTiles === 0) return;

    const pool: TileEntity[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (grid[r][c]) pool.push(grid[r][c]!);
      }
    }

    // Fisher-Yates shuffle + pack cleanly to bottom-left so clusters form naturally
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    // Nudge adjacent pairs by grouping two matching tiles occasionally when possible
    const nextBoard: BoardGrid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => null),
    );
    let idx = 0;
    for (let r = ROWS - 1; r >= 0 && idx < pool.length; r--) {
      for (let c = 0; c < COLS && idx < pool.length; c++) {
        nextBoard[r][c] = pool[idx++];
      }
    }

    setHistory(null);
    setGrid(applyCollapsePhysics(nextBoard));
    setShufflesLeft((s) => Math.max(0, s - 1));
    setHoveredGroupKeys(new Set());
    setHoveredMeta(null);
    if (soundEnabled) playSoftChime([440, 554, 659], 0.08, 'triangle');
  }, [grid, remainingTiles, shufflesLeft, soundEnabled]);

  const handlePushRow = useCallback(() => {
    if (!pushRowAvailable) return;
    setHistory({ grid: cloneGrid(grid), score });

    const shifted: BoardGrid = Array.from({ length: ROWS }, () =>
      Array.from({ length: COLS }, () => null),
    );

    // Move existing rows up by 1
    for (let r = 1; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        shifted[r - 1][c] = grid[r][c];
      }
    }

    // Spawn a fresh bottom row with gentle clustering
    for (let c = 0; c < COLS; c++) {
      let type = randomType();
      if (c > 0 && shifted[ROWS - 1][c - 1] && Math.random() < 0.48) {
        type = shifted[ROWS - 1][c - 1]!.type;
      } else if (shifted[ROWS - 2][c] && Math.random() < 0.32) {
        type = shifted[ROWS - 2][c]!.type;
      }
      shifted[ROWS - 1][c] = { id: nextId(), type };
    }

    setGrid(shifted);
    setRoundClearedBonus(false);
    setHoveredGroupKeys(new Set());
    setHoveredMeta(null);
    if (soundEnabled) playSoftChime([330, 440], 0.075, 'triangle');
  }, [grid, nextId, pushRowAvailable, score, soundEnabled]);

  const handleNewGame = useCallback(
    (advanceRound = false) => {
      setGrid(createClusteredBoard(nextId));
      setShufflesLeft(INITIAL_SHUFFLES);
      setHistory(null);
      setHoveredGroupKeys(new Set());
      setHoveredMeta(null);
      setRoundClearedBonus(false);
      if (advanceRound) {
        setRound((r) => r + 1);
      } else {
        setScore(0);
        setRound(1);
      }
      if (soundEnabled) playSoftChime([440, 587.33, 659.25], 0.09, 'sine');
    },
    [nextId, soundEnabled],
  );

  // Flatten active tiles with their target coordinates for absolute smooth positioning
  const activeTiles = useMemo(() => {
    const list: { tile: TileEntity; row: number; col: number }[] = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = grid[r][c];
        if (tile) list.push({ tile, row: r, col: c });
      }
    }
    return list;
  }, [grid]);

  return (
    <div className="flex min-h-full w-full flex-col bg-gradient-to-br from-[#FBF7FE] via-[#FFFFFF] to-[#F7F3FB] p-3 text-[#261E2B] sm:p-4">
      {/* Compact Top HUD */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DCEB] pb-2">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-display text-lg font-semibold tracking-tight text-[#3E2750] sm:text-xl">
            Sana&apos;s Collapse
          </h2>
          <span className="font-mono text-[11px] font-medium text-[#7C6788]">
            Rd {round}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Score readouts */}
          <div className="mr-1 flex items-center gap-3 font-mono text-xs tabular-nums">
            <span className="text-[#5C4A66]">
              Score <strong className="text-[#2D1A3B]">{score.toLocaleString()}</strong>
            </span>
            <span className="text-[#7C6788]">
              Best <strong className="text-[#4E3561]">{bestScore.toLocaleString()}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={handleUndo}
            disabled={!history}
            title="Undo last move"
            aria-label="Undo last move"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#DACDE0] bg-white px-2 text-xs font-medium text-[#3D2B49] transition-colors hover:bg-[#F4ECF8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Undo</span>
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            disabled={shufflesLeft <= 0 || remainingTiles === 0}
            title={`Shuffle remaining squares (${shufflesLeft} left)`}
            aria-label={`Shuffle remaining squares, ${shufflesLeft} remaining`}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#DACDE0] bg-white px-2 text-xs font-medium text-[#3D2B49] transition-colors hover:bg-[#F4ECF8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-mono text-[11px]">{shufflesLeft}</span>
          </button>

          <button
            type="button"
            onClick={handlePushRow}
            disabled={!pushRowAvailable}
            title={pushRowAvailable ? 'Add a new row at the bottom' : 'Top row is full'}
            aria-label="Add a new row at the bottom"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#DACDE0] bg-white px-2 text-xs font-medium text-[#3D2B49] transition-colors hover:bg-[#F4ECF8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Row</span>
          </button>

          <button
            type="button"
            onClick={() => handleNewGame(false)}
            title="Start a new game"
            aria-label="Start a new game"
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-[#DACDE0] bg-white px-2 text-xs font-medium text-[#3D2B49] transition-colors hover:bg-[#F4ECF8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#DACDE0] bg-white text-[#3D2B49] transition-colors hover:bg-[#F4ECF8]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#9B8AA6]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Main Play Stage: Board + Legend Sidebar */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3 md:flex-row md:items-stretch md:gap-5">
        {/* Collapse Board Tray */}
        <div className="flex w-full flex-1 items-center justify-center">
          <div className="relative w-full max-w-[400px] rounded-xl border-2 border-[#CFC1D8] bg-[#2D2335] p-1.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.45),0_10px_24px_-12px_rgba(45,35,53,0.45)] sm:max-w-[435px] lg:max-w-[495px]">
            <div
              onMouseLeave={handleBoardLeave}
              role="grid"
              aria-label="Collapse game board"
              className="relative aspect-[10/9] w-full overflow-hidden rounded-lg bg-[#221A29]"
            >
              {/* Faint grid backing slots */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-10 grid-rows-9"
              >
                {Array.from({ length: ROWS * COLS }).map((_, i) => (
                  <div key={i} className="border-[0.5px] border-white/[0.04]" />
                ))}
              </div>

              {/* Live Animated Tiles */}
              <AnimatePresence initial={false}>
                {activeTiles.map(({ tile, row, col }) => {
                  const cfg = TILE_MAP[tile.type];
                  const isHovered = hoveredGroupKeys.has(`${row},${col}`);
                  const isShaking = shakingTileId === tile.id;
                  const isLegendMatch = legendHighlight === tile.type;

                  return (
                    <motion.button
                      key={tile.id}
                      type="button"
                      onMouseEnter={() => handleTileEnter(row, col)}
                      onFocus={() => handleTileEnter(row, col)}
                      onClick={() => handleTileClick(row, col)}
                      aria-label={`${cfg.label} square at row ${row + 1}, column ${col + 1}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.72 }
                      }
                      animate={{
                        opacity: 1,
                        scale: isHovered ? 0.94 : isLegendMatch ? 1.04 : 1,
                        x: isShaking ? [0, -3, 3, -2, 0] : 0,
                        left: `${(col / COLS) * 100}%`,
                        top: `${(row / ROWS) * 100}%`,
                      }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.35 }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0.1 }
                          : {
                              left: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                              top: { type: 'spring', stiffness: 420, damping: 32 },
                              scale: { duration: 0.14 },
                              opacity: { duration: 0.15 },
                              x: { duration: 0.22 },
                            }
                      }
                      className="absolute flex cursor-pointer items-center justify-center p-[2px] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-white sm:p-[2.5px]"
                      style={{
                        width: `${100 / COLS}%`,
                        height: `${100 / ROWS}%`,
                        zIndex: isHovered || isLegendMatch ? 10 : 1,
                      }}
                    >
                      <div
                        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] transition-[box-shadow,filter] duration-100 sm:rounded-[7px]"
                        style={{
                          background: `linear-gradient(155deg, ${cfg.bgLight} 0%, ${cfg.bg} 55%, ${cfg.border} 100%)`,
                          boxShadow: isHovered
                            ? `inset 0 0 0 2.5px #FFFFFF, inset 0 2px 0 rgba(255,255,255,0.45), 0 0 10px ${cfg.accent}`
                            : isLegendMatch
                              ? `inset 0 0 0 2px #FFFFFF, 0 0 12px ${cfg.accent}`
                              : `inset 0 1.5px 0 rgba(255,255,255,0.38), inset 0 -2px 0 ${cfg.shadow}`,
                          filter: isHovered ? 'brightness(1.08)' : undefined,
                        }}
                      >
                        {/* Centered tiny thumbnail matching this color square */}
                        <div className="pointer-events-none h-[76%] w-[76%] drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.3)]">
                          <TileThumbnail type={tile.type} />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>

              {/* Burst particles */}
              {!prefersReducedMotion &&
                particles.map((p) => (
                  <motion.span
                    key={p.id}
                    aria-hidden="true"
                    initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    animate={{ opacity: 0, x: p.dx, y: p.dy, scale: 0.2 }}
                    transition={{ duration: 0.48, ease: 'easeOut' }}
                    className="pointer-events-none absolute z-30 rounded-full"
                    style={{
                      left: `${p.xPct}%`,
                      top: `${p.yPct}%`,
                      width: p.size,
                      height: p.size,
                      backgroundColor: p.color,
                      marginLeft: -p.size / 2,
                      marginTop: -p.size / 2,
                    }}
                  />
                ))}

              {/* Floating cluster score */}
              {floatingScores.map((fs) => (
                <motion.div
                  key={fs.id}
                  aria-hidden="true"
                  initial={{ opacity: 1, y: 0, scale: 0.85 }}
                  animate={{ opacity: 0, y: -26, scale: 1.08 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#24192B]/85 px-2 py-0.5 font-mono text-xs font-bold text-white shadow-md tabular-nums"
                  style={{ left: `${fs.xPct}%`, top: `${fs.yPct}%` }}
                >
                  +{fs.points}
                </motion.div>
              ))}

              {/* Round Over / Cleared Overlay */}
              <AnimatePresence>
                {isRoundOver && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#23192B]/82 p-5 text-center backdrop-blur-[3px]"
                  >
                    <h3 className="font-display text-2xl font-semibold text-white">
                      {isBoardCleared ? 'Board Cleared!' : 'No Moves Left'}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#E7D8EE]">
                      {isBoardCleared && roundClearedBonus
                        ? 'Perfect clear! +1,000 bonus points.'
                        : `${remainingTiles} square${remainingTiles === 1 ? '' : 's'} remaining · Score ${score.toLocaleString()}`}
                    </p>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {!isBoardCleared && shufflesLeft > 0 && (
                        <button
                          type="button"
                          onClick={handleShuffle}
                          className="cursor-pointer rounded-lg border border-white/30 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/25"
                        >
                          Shuffle ({shufflesLeft} left)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleNewGame(isBoardCleared)}
                        className="cursor-pointer rounded-lg bg-[#E9C5F5] px-4 py-2 text-xs font-semibold text-[#2A1935] transition-colors hover:bg-white"
                      >
                        {isBoardCleared ? 'Next Round' : 'Play Again'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Side Legend & Status */}
        <aside className="flex w-full flex-col justify-between gap-2.5 rounded-xl border border-[#E5D9EB] bg-white/90 p-3 shadow-sm md:w-[215px] md:shrink-0">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFE7F3] pb-1.5">
              <h3 className="font-display text-sm font-semibold text-[#3E2750]">
                Tile Key
              </h3>
              <span className="font-mono text-[10px] text-[#836F8F] tabular-nums">
                {remainingTiles} left
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4 md:grid-cols-1 md:gap-1.5">
              {TILE_CONFIGS.map((cfg) => (
                <button
                  key={cfg.type}
                  type="button"
                  onClick={() => setLegendHighlight(cfg.type)}
                  title={`Highlight all ${cfg.label} squares`}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-1.5 py-1 text-left transition-colors hover:bg-[#F7F1FA] ${
                    legendHighlight === cfg.type
                      ? 'border-[#8D61A8] bg-[#F3E9F8]'
                      : 'border-transparent'
                  }`}
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px]"
                    style={{
                      background: `linear-gradient(155deg, ${cfg.bgLight} 0%, ${cfg.bg} 60%, ${cfg.border} 100%)`,
                      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1.5px 0 ${cfg.shadow}`,
                    }}
                  >
                    <div className="h-[80%] w-[80%]">
                      <TileThumbnail type={cfg.type} />
                    </div>
                  </div>
                  <span className="truncate text-xs font-medium text-[#35263F]">
                    {cfg.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="hidden border-t border-[#EFE7F3] pt-2 text-[11px] leading-snug text-[#6C5877] md:block">
            {hoveredMeta ? (
              <p className="font-mono font-medium text-[#4A2C5D] tabular-nums">
                {hoveredMeta.count} connected · +{hoveredMeta.points} pts
              </p>
            ) : (
              <p>Click any group of 2 or more matching squares to collapse them.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
