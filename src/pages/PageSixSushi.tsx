import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import sushiBg from '../assets/images/sushi_table_bg_1798652963500.jpg';
import type { ScrapbookPageProps } from '../types/scrapbook';
import { playGentlePop, playSoftChime } from '../utils/playfulChime';

interface AddedIngredients {
  vinegar: boolean;
  sesameOil: boolean;
  soySauce: boolean;
  ginger: boolean;
}

export function PageSixSushi(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [added, setAdded] = useState<AddedIngredients>({
    vinegar: false,
    sesameOil: false,
    soySauce: false,
    ginger: false,
  });
  const [pouring, setPouring] = useState<keyof AddedIngredients | null>(null);
  const [rolled, setRolled] = useState(false);
  const [eatenCount, setEatenCount] = useState(0);
  const [toast, setToast] = useState<string>('Tap each ingredient to season the sushi!');

  const handleIngredientClick = (
    key: keyof AddedIngredients,
    message: string,
    notes: number[],
  ) => {
    playSoftChime(notes, 0.12, 'sine');
    setAdded((prev) => ({ ...prev, [key]: true }));
    setPouring(key);
    setToast(message);
    window.setTimeout(() => {
      setPouring((curr) => (curr === key ? null : curr));
    }, 850);
  };

  const handleRollSushi = () => {
    if (rolled) {
      if (eatenCount < 4) {
        playGentlePop();
        const nextEaten = eatenCount + 1;
        setEatenCount(nextEaten);
        setToast(nextEaten === 4 ? 'Delicious! Tap Reset to roll again.' : 'Yum! Tap to taste another piece.');
      }
      return;
    }
    playSoftChime([392, 523, 659, 784], 0.1, 'triangle');
    setRolled(true);
    setEatenCount(0);
    setToast('Fresh sushi rolls ready! Tap the plate to taste.');
  };

  const handleReset = () => {
    playGentlePop();
    setAdded({
      vinegar: false,
      sesameOil: false,
      soySauce: false,
      ginger: false,
    });
    setRolled(false);
    setEatenCount(0);
    setPouring(null);
    setToast('Ready to make a fresh batch!');
  };

  const seasonedCount = Object.values(added).filter(Boolean).length;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F5E6CE] px-3 py-3 sm:px-6 sm:py-4">
      {/* Warm sunlit Japanese wooden sushi counter backdrop */}
      <img
        src={sushiBg}
        alt="Warm sunlit wooden Japanese kitchen counter ready for sushi making"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
      />

      {/* Soft top banner with stacked interest balloon & title */}
      <div className="relative z-20 flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col items-start gap-1.5">
          <div className="rounded-full border border-[#E2D9C8] bg-white/95 px-3 py-1 shadow-sm backdrop-blur-[2px]">
            <p className="font-display text-xs font-semibold tracking-tight text-[#2C241D] sm:text-[13px]">
              Some of Sana&rsquo;s Interests:
            </p>
          </div>
          <div className="rounded-lg border border-[#D8C19A] bg-[#FFFBF2]/92 px-3 py-1.5 shadow-sm backdrop-blur-[2px]">
            <p className="font-display text-sm font-semibold text-[#3C2819] sm:text-base">
              Sushi Making
            </p>
            <p className="font-mono text-[10px] text-[#7A5E42]">
              {toast}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-[#CBB084] bg-[#FFF8EB]/92 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#543A24] shadow-sm transition-colors hover:bg-[#F5E8D0] cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Interactive Ingredient Shelf & Rolling Counter */}
      <div className="relative z-20 my-auto flex flex-col items-center gap-3 pt-2 sm:gap-4">
        {/* Top Row: Rice Vinegar, Sesame Oil, Soy Sauce, Pickled Ginger */}
        <div className="grid w-full max-w-[680px] grid-cols-4 items-end gap-2 sm:gap-4">
          {/* 1. Rice Vinegar Bottle */}
          <motion.button
            type="button"
            onClick={() =>
              handleIngredientClick(
                'vinegar',
                'Splashed rice vinegar for tangy sushi rice!',
                [587, 740, 880],
              )
            }
            animate={
              pouring === 'vinegar' && !prefersReducedMotion
                ? { rotate: [0, 26, 18, 0], y: [0, -8, 0] }
                : undefined
            }
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.65 }}
            aria-label="Add rice vinegar"
            className="group relative flex flex-col items-center cursor-pointer"
          >
            <svg viewBox="0 0 80 118" className="h-24 w-auto drop-shadow-[0_10px_12px_rgba(62,40,18,0.28)] sm:h-32" fill="none">
              <rect x="31" y="4" width="18" height="14" rx="3" fill="#D95E50" stroke="#6E2820" strokeWidth="2.4" />
              <path d="M29 18 H51 V34 L62 56 V104 C62 110 57 114 50 114 H30 C23 114 18 110 18 104 V56 L29 34 Z" fill="#FCF6DE" stroke="#857452" strokeWidth="2.5" />
              <path d="M21 60 H59 V102 C59 107 55 110 50 110 H30 C25 110 21 107 21 102 Z" fill="#F2E29C" opacity="0.65" />
              <rect x="23" y="64" width="34" height="32" rx="3" fill="#FFFDF5" stroke="#C5B085" strokeWidth="1.5" />
              <circle cx="40" cy="76" r="6" fill="#E39D46" opacity="0.85" />
              <path d="M29 88 H51" stroke="#6E573B" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <AnimatePresence>
              {pouring === 'vinegar' && (
                <motion.span
                  initial={{ y: -4, opacity: 1 }}
                  animate={{ y: 26, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute -top-1 right-1 h-3 w-3 rounded-full bg-[#BBE7FA] ring-2 ring-white"
                />
              )}
            </AnimatePresence>
            <span className={`mt-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold sm:text-[10.5px] ${added.vinegar ? 'bg-[#3F6B4E] text-white' : 'bg-[#FFF9ED]/92 text-[#4B3522]'}`}>
              Rice Vinegar{added.vinegar ? ' ✓' : ''}
            </span>
          </motion.button>

          {/* 2. Sesame Oil Bottle */}
          <motion.button
            type="button"
            onClick={() =>
              handleIngredientClick(
                'sesameOil',
                'Drizzled toasted golden sesame oil!',
                [523, 659, 784],
              )
            }
            animate={
              pouring === 'sesameOil' && !prefersReducedMotion
                ? { rotate: [0, 24, 14, 0], y: [0, -8, 0] }
                : undefined
            }
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.65 }}
            aria-label="Add sesame oil"
            className="group relative flex flex-col items-center cursor-pointer"
          >
            <svg viewBox="0 0 80 118" className="h-24 w-auto drop-shadow-[0_10px_12px_rgba(62,40,18,0.28)] sm:h-32" fill="none">
              <rect x="30" y="6" width="20" height="14" rx="3" fill="#4A2F1C" stroke="#2D1B10" strokeWidth="2.4" />
              <path d="M29 20 H51 V34 L60 54 V104 C60 110 55 114 49 114 H31 C25 114 20 110 20 104 V54 L29 34 Z" fill="#C97E24" stroke="#6E4110" strokeWidth="2.5" />
              <path d="M24 58 H56 V101 C56 106 53 109 48 109 H32 C27 109 24 106 24 101 Z" fill="#E39D3B" opacity="0.72" />
              <rect x="25" y="64" width="30" height="30" rx="3" fill="#FFF7DF" stroke="#A67638" strokeWidth="1.5" />
              <path d="M31 76 Q40 66 49 76 Q40 86 31 76 Z" fill="#C97E24" />
              <path d="M32 87 H48" stroke="#6B4A23" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <AnimatePresence>
              {pouring === 'sesameOil' && (
                <motion.span
                  initial={{ y: -4, opacity: 1 }}
                  animate={{ y: 26, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute -top-1 right-1 h-3 w-3 rounded-full bg-[#F7BA3E] ring-2 ring-[#FFF1C4]"
                />
              )}
            </AnimatePresence>
            <span className={`mt-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold sm:text-[10.5px] ${added.sesameOil ? 'bg-[#3F6B4E] text-white' : 'bg-[#FFF9ED]/92 text-[#4B3522]'}`}>
              Sesame Oil{added.sesameOil ? ' ✓' : ''}
            </span>
          </motion.button>

          {/* 3. Soy Sauce Cruet */}
          <motion.button
            type="button"
            onClick={() =>
              handleIngredientClick(
                'soySauce',
                'Poured savory soy sauce into the dipping dish!',
                [392, 494, 587],
              )
            }
            animate={
              pouring === 'soySauce' && !prefersReducedMotion
                ? { rotate: [0, -24, -14, 0], y: [0, -8, 0] }
                : undefined
            }
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.65 }}
            aria-label="Add soy sauce"
            className="group relative flex flex-col items-center cursor-pointer"
          >
            <svg viewBox="0 0 86 116" className="h-24 w-auto drop-shadow-[0_10px_12px_rgba(62,40,18,0.3)] sm:h-32" fill="none">
              {/* Red cap + spout */}
              <path d="M29 18 H57 L64 26 H52 V34 H34 V26 H22 Z" fill="#C9332D" stroke="#611613" strokeWidth="2.3" strokeLinejoin="round" />
              {/* Bulbous glass body */}
              <path d="M33 34 H53 L68 78 C71 96 60 112 43 112 C26 112 15 96 18 78 Z" fill="#3B1D14" stroke="#220F0A" strokeWidth="2.6" />
              {/* Gloss reflection */}
              <path d="M28 66 C25 78 26 90 31 98" stroke="#9B6752" strokeWidth="3.5" strokeLinecap="round" opacity="0.55" />
              {/* Classic wave band */}
              <rect x="26" y="70" width="34" height="18" rx="3" fill="#FFF7EB" opacity="0.92" />
              <circle cx="43" cy="79" r="5" fill="#C9332D" />
            </svg>
            <AnimatePresence>
              {pouring === 'soySauce' && (
                <motion.span
                  initial={{ y: -4, opacity: 1 }}
                  animate={{ y: 26, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute -top-1 left-2 h-3 w-3 rounded-full bg-[#4A251B] ring-2 ring-[#B48573]"
                />
              )}
            </AnimatePresence>
            <span className={`mt-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold sm:text-[10.5px] ${added.soySauce ? 'bg-[#3F6B4E] text-white' : 'bg-[#FFF9ED]/92 text-[#4B3522]'}`}>
              Soy Sauce{added.soySauce ? ' ✓' : ''}
            </span>
          </motion.button>

          {/* 4. Pickled Ginger (Gari) Dish */}
          <motion.button
            type="button"
            onClick={() =>
              handleIngredientClick(
                'ginger',
                'Added fresh rosy pickled ginger ribbons!',
                [659, 784, 987],
              )
            }
            animate={
              pouring === 'ginger' && !prefersReducedMotion
                ? { scale: [1, 1.12, 1], rotate: [0, -5, 5, 0] }
                : undefined
            }
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            transition={{ duration: 0.6 }}
            aria-label="Add pickled ginger"
            className="group relative flex flex-col items-center cursor-pointer"
          >
            <svg viewBox="0 0 112 96" className="h-20 w-auto drop-shadow-[0_10px_12px_rgba(62,40,18,0.25)] sm:h-24" fill="none">
              {/* Little porcelain saucer */}
              <ellipse cx="56" cy="64" rx="48" ry="22" fill="#F9F6F0" stroke="#9C8E7A" strokeWidth="2.8" />
              <ellipse cx="56" cy="62" rx="37" ry="15" fill="#ECE6DA" />
              {/* Rosy scalloped ginger petals */}
              <path d="M26 56 C24 38 44 32 52 46 C58 32 76 32 82 48 C90 46 92 60 80 65 C68 72 42 74 28 64 Z" fill="#F8C2CA" stroke="#B66B77" strokeWidth="2" />
              <path d="M36 52 C42 40 58 40 62 54 C68 44 80 48 76 60" stroke="#FFE6EA" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M38 61 C48 56 64 56 72 62" stroke="#E598A5" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className={`mt-1 rounded px-2 py-0.5 font-mono text-[9.5px] font-semibold sm:text-[10.5px] ${added.ginger ? 'bg-[#3F6B4E] text-white' : 'bg-[#FFF9ED]/92 text-[#4B3522]'}`}>
              Pickled Ginger{added.ginger ? ' ✓' : ''}
            </span>
          </motion.button>
        </div>

        {/* Bottom Center: Interactive Bamboo Mat & Finished Sushi Rolls */}
        <motion.button
          type="button"
          onClick={handleRollSushi}
          whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          aria-label={rolled ? 'Tap sushi rolls to eat a piece' : 'Roll the sushi on the bamboo mat'}
          className="relative flex w-full max-w-[540px] flex-col items-center rounded-2xl border-2 border-[#B38B55] bg-[#E8C991]/95 px-4 py-3 shadow-[0_14px_26px_rgba(62,38,16,0.3)] cursor-pointer sm:px-6 sm:py-4"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(164,120,62,0.18) 0px, rgba(164,120,62,0.18) 3px, transparent 3px, transparent 10px)',
          }}
        >
          {/* Decorative condiment spatter drops resting directly on the bamboo mat around the rolls */}
          {rolled && (
            <svg
              viewBox="0 0 540 120"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              {/* Rice vinegar glistening clear-aqua sheen droplets */}
              {added.vinegar && (
                <g opacity="0.92">
                  <ellipse cx="42" cy="30" rx="6" ry="3.5" fill="#E8F7FE" stroke="#85CBE8" strokeWidth="1" />
                  <circle cx="56" cy="22" r="2.6" fill="#F2FBFF" stroke="#85CBE8" strokeWidth="0.9" />
                  <ellipse cx="486" cy="86" rx="7" ry="4" fill="#E8F7FE" stroke="#85CBE8" strokeWidth="1" />
                  <circle cx="468" cy="96" r="2.8" fill="#F2FBFF" stroke="#85CBE8" strokeWidth="0.9" />
                  <circle cx="196" cy="20" r="2.5" fill="#F2FBFF" stroke="#85CBE8" strokeWidth="0.9" />
                  <ellipse cx="348" cy="100" rx="5.5" ry="3" fill="#E8F7FE" stroke="#85CBE8" strokeWidth="0.9" />
                </g>
              )}

              {/* Sesame oil warm golden amber spatter drops */}
              {added.sesameOil && (
                <g>
                  <ellipse cx="52" cy="84" rx="8.5" ry="4.5" fill="#E69E24" opacity="0.88" />
                  <ellipse cx="50" cy="82.5" rx="3" ry="1.3" fill="#FFF2B2" opacity="0.8" />
                  <circle cx="70" cy="94" r="3.4" fill="#D98B14" opacity="0.86" />
                  <circle cx="62" cy="70" r="2.2" fill="#F0B435" opacity="0.85" />
                  <ellipse cx="494" cy="34" rx="7.5" ry="4.2" fill="#E69E24" opacity="0.86" />
                  <ellipse cx="492" cy="32.5" rx="2.6" ry="1.1" fill="#FFF2B2" opacity="0.8" />
                  <circle cx="476" cy="24" r="3" fill="#D98B14" opacity="0.85" />
                  <circle cx="272" cy="102" r="2.8" fill="#E69E24" opacity="0.82" />
                </g>
              )}

              {/* Soy sauce rich dark espresso spatter drops */}
              {added.soySauce && (
                <g>
                  <path
                    d="M84 96 C82 90 92 86 98 92 C104 97 96 105 88 102 C85 101 84 98 84 96 Z"
                    fill="#3E1B11"
                    opacity="0.9"
                  />
                  <ellipse cx="90" cy="93.5" rx="2.5" ry="1.1" fill="#8C5843" opacity="0.7" />
                  <circle cx="107" cy="99" r="3" fill="#3E1B11" opacity="0.86" />
                  <circle cx="77" cy="105" r="2.1" fill="#4E2417" opacity="0.82" />
                  <ellipse cx="446" cy="92" rx="9" ry="4.8" fill="#3E1B11" opacity="0.9" />
                  <ellipse cx="444" cy="90.5" rx="3" ry="1.2" fill="#8C5843" opacity="0.7" />
                  <circle cx="431" cy="84" r="2.8" fill="#4E2417" opacity="0.85" />
                  <circle cx="460" cy="81" r="2" fill="#3E1B11" opacity="0.8" />
                  <circle cx="170" cy="98" r="2.4" fill="#3E1B11" opacity="0.78" />
                </g>
              )}
            </svg>
          )}

          {!rolled ? (
            <div className="relative z-10 flex w-full items-center justify-around gap-3 py-1">
              {/* Steamed rice + nori + salmon, avocado & live visual condiments */}
              <div className="relative flex h-22 w-48 items-center justify-center rounded-lg border-2 border-[#233229] bg-[#2C3E33] shadow-inner sm:h-26 sm:w-60">
                <svg viewBox="0 0 220 92" className="h-[88%] w-[94%]" fill="none" aria-hidden="true">
                  {/* Rice bed base — subtly tinted by vinegar & sesame oil */}
                  <rect
                    x="4"
                    y="4"
                    width="212"
                    height="84"
                    rx="10"
                    fill={
                      added.sesameOil
                        ? '#FFF4D8'
                        : added.vinegar
                          ? '#F6FBFF'
                          : '#FFFDF7'
                    }
                    stroke={added.soySauce ? '#5B2B1B' : '#E8E1D3'}
                    strokeWidth={added.soySauce ? 3 : 1.5}
                  />

                  {/* Subtle vinegar gloss bands across rice */}
                  {added.vinegar && (
                    <g opacity="0.72">
                      <path d="M18 14 L52 14 L32 78 L8 78 Z" fill="#E3F5FD" />
                      <path d="M124 14 L148 14 L128 78 L104 78 Z" fill="#E3F5FD" />
                      <ellipse cx="78" cy="18" rx="7" ry="2.6" fill="#FFFFFF" />
                      <ellipse cx="178" cy="70" rx="8" ry="2.8" fill="#FFFFFF" />
                      <circle cx="196" cy="20" r="3" fill="#BFE7F8" />
                    </g>
                  )}

                  {/* Salmon strip */}
                  <rect x="16" y="25" width="188" height="16" rx="8" fill="#FA8F68" />
                  <path d="M28 29 C50 32, 62 29, 86 33" stroke="#FFD2BC" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
                  <path d="M116 30 C138 34, 158 28, 186 32" stroke="#FFD2BC" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />

                  {/* Avocado strip */}
                  <rect x="16" y="45" width="188" height="13" rx="6.5" fill="#89C05E" />
                  <path d="M26 50 H188" stroke="#B7E08E" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />

                  {/* Sesame oil golden zig-zag drizzle + toasted sesame seeds */}
                  {added.sesameOil && (
                    <g>
                      <path
                        d="M24 23 C36 39, 46 21, 58 41 C70 61, 82 23, 96 42 C110 61, 122 22, 136 42 C150 61, 164 23, 178 44 C188 57, 194 40, 200 32"
                        stroke="#E09419"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        opacity="0.86"
                      />
                      <circle cx="34" cy="14" r="2.2" fill="#C97E24" />
                      <circle cx="64" cy="72" r="2.2" fill="#C97E24" />
                      <circle cx="104" cy="13" r="2" fill="#D99429" />
                      <circle cx="146" cy="74" r="2.2" fill="#C97E24" />
                      <circle cx="188" cy="15" r="2" fill="#D99429" />
                    </g>
                  )}

                  {/* Soy sauce savory dark amber brush strokes & drips */}
                  {added.soySauce && (
                    <g>
                      <path
                        d="M20 69 C48 64, 72 74, 102 68 C132 62, 164 73, 198 67"
                        stroke="#461F13"
                        strokeWidth="4.6"
                        strokeLinecap="round"
                        opacity="0.88"
                      />
                      <ellipse cx="42" cy="75" rx="6" ry="3.2" fill="#461F13" opacity="0.85" />
                      <ellipse cx="164" cy="16" rx="8" ry="3.5" fill="#461F13" opacity="0.8" />
                      <circle cx="180" cy="18" r="2.6" fill="#6E3522" opacity="0.85" />
                    </g>
                  )}

                  {/* Rosy pickled ginger ribbons */}
                  {added.ginger && (
                    <g>
                      <path
                        d="M72 22 C68 11, 86 9, 92 20 C98 10, 114 11, 116 23 C106 31, 82 32, 72 22 Z"
                        fill="#F9C1C9"
                        stroke="#B86B78"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M80 19 C86 13, 98 14, 104 20"
                        stroke="#FFE9ED"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </g>
                  )}
                </svg>
              </div>

              <div className="text-left">
                <p className="font-display text-base font-semibold text-[#3C2615] sm:text-lg">
                  Roll Sushi Mat
                </p>
                <p className="font-mono text-[10px] text-[#6B4A2A]">
                  {seasonedCount}/4 seasoned · Tap to roll!
                </p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {added.vinegar && (
                    <span className="rounded bg-[#E2F4FC] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#1E5C78] ring-1 ring-[#9ED6EE]">
                      vinegar
                    </span>
                  )}
                  {added.sesameOil && (
                    <span className="rounded bg-[#FFF1C4] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#7A4D09] ring-1 ring-[#E8BE5D]">
                      oil
                    </span>
                  )}
                  {added.soySauce && (
                    <span className="rounded bg-[#4A2216] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#FDECE4]">
                      soy
                    </span>
                  )}
                  {added.ginger && (
                    <span className="rounded bg-[#FFE0E6] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#873847] ring-1 ring-[#E6A3AF]">
                      ginger
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex w-full items-center justify-center gap-4 py-2 sm:gap-6">
              {[0, 1, 2, 3].map((piece) => {
                const isEaten = piece < eatenCount;
                return (
                  <motion.div
                    key={piece}
                    initial={{ scale: 0.4, rotate: -20, opacity: 0 }}
                    animate={{
                      scale: isEaten ? 0.25 : 1,
                      rotate: isEaten ? 25 : 0,
                      opacity: isEaten ? 0.18 : 1,
                    }}
                    transition={{ delay: isEaten ? 0 : piece * 0.06, type: 'spring', stiffness: 260, damping: 18 }}
                    className="flex flex-col items-center"
                  >
                    <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-md sm:h-16 sm:w-16" fill="none">
                      {/* Outer nori wrap */}
                      <circle cx="32" cy="32" r="28" fill="#233229" stroke="#16211B" strokeWidth="2.5" />
                      {/* Rice ring — slightly golden if sesame oil added, slightly cool-glossy if rice vinegar added */}
                      <circle
                        cx="32"
                        cy="32"
                        r="22"
                        fill={
                          added.sesameOil
                            ? '#FFF4D4'
                            : added.vinegar
                              ? '#F2FAFE'
                              : '#FFFDF6'
                        }
                      />

                      {/* Rice vinegar glossy highlight crescent & sparkle beads */}
                      {added.vinegar && (
                        <g>
                          <path
                            d="M15 26 A18 18 0 0 1 32 12"
                            stroke="#C8ECF9"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            opacity="0.95"
                          />
                          <circle cx="17" cy="36" r="1.8" fill="#FFFFFF" />
                          <circle cx="23" cy="17" r="1.6" fill="#FFFFFF" />
                          <circle cx="44" cy="46" r="1.7" fill="#D5F1FC" />
                        </g>
                      )}

                      {/* Fillings */}
                      <circle cx="27" cy="29" r="7.5" fill="#FA8960" />
                      <circle cx="25" cy="27" r="2" fill="#FFD1BC" opacity="0.7" />
                      <circle cx="38" cy="35" r="6" fill="#8CC462" />

                      {/* Sesame oil golden drizzle arc & toasted sesame seed specks */}
                      {added.sesameOil && (
                        <g>
                          <path
                            d="M18 41 C26 48, 39 49, 46 40"
                            stroke="#E59A1C"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            opacity="0.88"
                          />
                          <circle cx="36" cy="16" r="1.6" fill="#C4771B" />
                          <circle cx="17" cy="28" r="1.5" fill="#C4771B" />
                          <circle cx="48" cy="34" r="1.6" fill="#D98D20" />
                          <circle cx="31" cy="49" r="1.5" fill="#C4771B" />
                        </g>
                      )}

                      {/* Soy sauce dark espresso dip edge & glaze drop */}
                      {added.soySauce && (
                        <g>
                          <path
                            d="M12 41 A22 22 0 0 0 47 47 L43 42 A16 16 0 0 1 17 37 Z"
                            fill="#441E12"
                            opacity="0.92"
                          />
                          <path
                            d="M18 45 C25 50, 34 51, 41 47"
                            stroke="#8B513A"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            opacity="0.75"
                          />
                          <circle cx="28" cy="20" r="2.2" fill="#4E2315" opacity="0.86" />
                        </g>
                      )}

                      {/* Pickled ginger double ribbon petal */}
                      {added.ginger && (
                        <g>
                          <ellipse cx="44" cy="21" rx="5.5" ry="3.2" transform="rotate(-18 44 21)" fill="#F9BFC8" stroke="#B66B77" strokeWidth="1" />
                          <ellipse cx="41" cy="18" rx="4" ry="2.2" transform="rotate(14 41 18)" fill="#FFE0E5" />
                        </g>
                      )}
                    </svg>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.button>
      </div>

      {/* Tiny dipping dish indicator on bottom right */}
      <div className="pointer-events-none relative z-20 flex justify-end">
        <div className="flex items-center gap-2 rounded-full border border-[#CBB084] bg-[#FFFBF2]/92 px-3 py-1 font-mono text-[10px] text-[#5B412A] shadow-sm">
          <span
            className={`h-3 w-3 rounded-full border border-[#8C7A65] ${
              added.soySauce ? 'bg-[#3A1C12]' : 'bg-[#F4EEE4]'
            }`}
          />
          <span>
            Soy dish {added.soySauce ? 'filled' : 'empty'}
          </span>
        </div>
      </div>
    </div>
  );
}
