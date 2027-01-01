import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import courtyardBg from '../assets/images/sagwa_courtyard_bg_1798652962698.jpg';
import type { ScrapbookPageProps } from '../types/scrapbook';
import { playGentlePop, playPurrMeow, playSoftChime } from '../utils/playfulChime';

/* Sagwa Miao illustration:
 * snowy-white fluffy fur with prominent white cheek tufts on both sides,
 * lighter warm brown Siamese markings (rounded N/S/E/W mask inside head boundary),
 * pale sky-blue almond eyes, and a wrapped 3-lobe orange bunting collar
 * with gold fringe and a tiny black outline at the outer edge of the fringe. */
function SagwaIllustration({
  excited,
  mood,
  reducedMotion: _reducedMotion,
}: {
  excited: boolean;
  mood: 'idle' | 'happy' | 'playful' | 'calligraphy';
  reducedMotion: boolean;
}) {
  // Exact 3-lobe scalloped bunting path wrapped cleanly around the neck
  const buntingTop = 'M78 150 Q 132 166 186 150';
  const orangeLobesPath =
    'M78 150 Q 132 165 186 150 L 185 157 C 181 174, 158 176, 150 160 C 142 182, 122 182, 114 160 C 106 176, 83 174, 79 157 Z';
  const goldFringePath =
    'M78 156 C 81 179, 108 182, 114 165 C 122 189, 142 189, 150 165 C 156 182, 183 179, 186 156 L 185 153 C 181 171, 158 173, 150 158 C 142 179, 122 179, 114 158 C 106 173, 83 171, 79 153 Z';

  return (
    <svg
      viewBox="0 0 264 276"
      fill="none"
      className="h-auto w-full select-none drop-shadow-[0_12px_20px_rgba(44,28,18,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <clipPath id="sagwa-left-eye-clip">
          <path d="M87 109 C 95 94, 115 96, 121 108 C 113 119, 95 119, 87 109 Z" />
        </clipPath>
        <clipPath id="sagwa-right-eye-clip">
          <path d="M143 108 C 149 96, 169 94, 177 109 C 169 119, 151 119, 143 108 Z" />
        </clipPath>
      </defs>

      {/* Long white bushy calligraphy tail with warm brown brush tip */}
      <motion.g
        style={{ originX: '170px', originY: '196px' }}
        animate={
          excited
            ? { rotate: [0, 16, -12, 12, 0] }
            : { rotate: [0, 5, -3.5, 0] }
        }
        transition={{
          duration: excited ? 0.85 : 4.4,
          repeat: excited ? 1 : Infinity,
          ease: 'easeInOut',
        }}
      >
        <path
          d="M170 204 C 218 203, 242 162, 231 114 C 227 96, 214 78, 204 74 C 204 92, 212 106, 213 128 C 215 156, 196 184, 168 186"
          fill="#FBF0DC"
          stroke="#594131"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Lighter warm-brown calligraphy-brush tip */}
        <path
          d="M204 74 C 214 78, 227 96, 231 114 C 234 128, 228 134, 213 130 C 212 108, 204 92, 204 74 Z"
          fill="#8B6244"
          stroke="#5A3C27"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </motion.g>

      {/* Soft yellow-peach tinged white seated body */}
      <path
        d="M84 156 C 68 178, 66 226, 92 242 C 110 250, 154 250, 172 242 C 198 226, 196 178, 180 156 Z"
        fill="#FBF0DC"
        stroke="#594131"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <ellipse cx="132" cy="206" rx="34" ry="30" fill="#FFF6E6" />
      <ellipse cx="132" cy="212" rx="44" ry="26" fill="#EAD6BA" opacity="0.28" />

      {/* Back paws with lighter warm-brown Siamese mitten boots */}
      <ellipse cx="90" cy="236" rx="22" ry="12" fill="#8B6244" stroke="#5A3C27" strokeWidth="2.8" />
      <ellipse cx="174" cy="236" rx="22" ry="12" fill="#8B6244" stroke="#5A3C27" strokeWidth="2.8" />

      {/* Front slender white legs ending in warm-brown mitten paws */}
      <path
        d="M100 188 L 98 232 C 98 242, 106 247, 114 247 C 122 247, 126 242, 126 232 L 124 188"
        fill="#FBF0DC"
        stroke="#594131"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M99 221 C 102 217, 122 217, 125 221 L 125 234 C 125 243, 120 247, 112 247 C 104 247, 99 243, 99 234 Z"
        fill="#8B6244"
        stroke="#5A3C27"
        strokeWidth="2.4"
      />
      <path d="M107 240 V 245 M116 240 V 245" stroke="#B68A68" strokeWidth="1.8" strokeLinecap="round" />

      <path
        d="M140 188 L 138 232 C 138 242, 142 247, 150 247 C 158 247, 166 242, 166 232 L 164 188"
        fill="#FBF0DC"
        stroke="#594131"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M139 221 C 142 217, 162 217, 165 221 L 165 234 C 165 243, 160 247, 152 247 C 144 247, 139 243, 139 234 Z"
        fill="#8B6244"
        stroke="#5A3C27"
        strokeWidth="2.4"
      />
      <path d="M148 240 V 245 M157 240 V 245" stroke="#B68A68" strokeWidth="1.8" strokeLinecap="round" />

      {/* 3-Lobe Orange Scalloped Bunting Collar with Gold Fringe & Tiny Black Outer Edge */}
      <g>
        {/* Outer gold fringe layer with crisp tiny black outline at the very edge */}
        <path
          d={goldFringePath}
          fill="#F5C842"
          stroke="#1D1917"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Delicate gold fringe vertical ticks following the 3 curved lobes */}
        {[
          [82, 166, 81, 171],
          [87, 172, 86, 177],
          [93, 175, 93, 180],
          [100, 174, 100, 179],
          [106, 171, 107, 176],
          [111, 166, 112, 170],
          [118, 171, 117, 176],
          [123, 178, 122, 183],
          [129, 181, 129, 186],
          [135, 181, 135, 186],
          [141, 178, 142, 183],
          [146, 171, 147, 176],
          [153, 166, 152, 170],
          [158, 171, 157, 176],
          [164, 174, 164, 179],
          [171, 175, 171, 180],
          [177, 172, 178, 177],
          [182, 166, 183, 171],
        ].map(([x1, y1, x2, y2], idx) => (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#C99214"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        ))}
        {/* Main orange 3-lobe scalloped bunting wrapped snugly around neck */}
        <path
          d={orangeLobesPath}
          fill="#F07B2E"
          stroke="#9E4212"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Soft warm orange highlight swooshes on each lobe */}
        <path
          d="M84 159 C 90 169, 104 169, 110 159"
          stroke="#FFA963"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M119 161 C 125 174, 139 174, 145 161"
          stroke="#FFA963"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M154 159 C 160 169, 174 169, 180 159"
          stroke="#FFA963"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Crisp curved bunting top seam wrapping neck */}
        <path
          d={buntingTop}
          stroke="#7A320C"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Lighter warm-brown shorter curved ears with soft light-pink interiors */}
      <motion.g
        style={{ originX: '88px', originY: '82px' }}
        animate={excited ? { rotate: [0, -9, 6, -3, 0] } : undefined}
        transition={{ duration: 0.5 }}
      >
        <path
          d="M67 93 C 62 72, 62 49, 73 41 C 83 35, 98 46, 111 61 Z"
          fill="#8B6244"
          stroke="#5A3C27"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M73 83 C 70 68, 70 54, 77 49 C 83 45, 92 52, 101 64 Z"
          fill="#F2B8C2"
        />
        <path d="M74 72 L 80 63 L 84 73" stroke="#FBF0DC" strokeWidth="2.3" strokeLinecap="round" />
      </motion.g>
      <motion.g
        style={{ originX: '176px', originY: '82px' }}
        animate={excited ? { rotate: [0, 9, -6, 3, 0] } : undefined}
        transition={{ duration: 0.5 }}
      >
        <path
          d="M197 93 C 202 72, 202 49, 191 41 C 181 35, 166 46, 153 61 Z"
          fill="#8B6244"
          stroke="#5A3C27"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M191 83 C 194 68, 194 54, 187 49 C 181 45, 172 52, 163 64 Z"
          fill="#F2B8C2"
        />
        <path d="M190 72 L 184 63 L 180 73" stroke="#FBF0DC" strokeWidth="2.3" strokeLinecap="round" />
      </motion.g>

      {/* Fluffy snowy-white round kitten head with prominent 3-spike white fur tufts on far left & right */}
      <path
        d="M132 54
           C 146 54, 162 59, 174 68
           C 188 79, 195 94, 196 104
           L 210 99
           L 199 112
           L 217 116
           L 200 125
           L 212 135
           L 193 136
           C 184 150, 162 162, 132 162
           C 102 162, 80 150, 71 136
           L 52 135
           L 64 125
           L 47 116
           L 65 112
           L 54 99
           L 68 104
           C 69 94, 76 79, 90 68
           C 102 59, 118 54, 132 54 Z"
        fill="#FBF0DC"
        stroke="#594131"
        strokeWidth="3.1"
        strokeLinejoin="round"
      />
      {/* Delicate fluffy hair tuft on top of head */}
      <path
        d="M123 55 C 126 46, 133 46, 134 54 C 138 47, 144 48, 142 56"
        fill="#FBF0DC"
        stroke="#594131"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Lighter warm-brown Siamese mask: rounded overall with gently rounded N/S/E/W points inside head boundary */}
      <path
        d="M132 64
           C 138 64, 144 71, 152 79
           C 164 90, 182 99, 185 110
           C 187 117, 179 124, 169 131
           C 157 139, 143 151, 132 151
           C 121 151, 107 139, 95 131
           C 85 124, 77 117, 79 110
           C 82 99, 100 90, 112 79
           C 120 71, 126 64, 132 64 Z"
        fill="#8B6244"
      />
      {/* Soft lighter cocoa inner contour for plush dimensional look */}
      <path
        d="M132 76
           C 137 76, 142 82, 149 89
           C 158 97, 171 104, 173 111
           C 175 116, 168 121, 160 127
           C 151 134, 140 142, 132 142
           C 124 142, 113 134, 104 127
           C 96 121, 89 116, 91 111
           C 93 104, 106 97, 115 89
           C 122 82, 127 76, 132 76 Z"
        fill="#A17656"
        opacity="0.52"
      />

      {/* Large expressive pale sky-blue tilted almond eyes */}
      {mood === 'happy' || mood === 'calligraphy' ? (
        <>
          <path
            d="M89 111 C 96 97, 114 97, 121 108"
            stroke="#FFF9F0"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M143 108 C 150 97, 168 97, 175 111"
            stroke="#FFF9F0"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Left almond eye */}
          <g clipPath="url(#sagwa-left-eye-clip)">
            <path
              d="M87 109 C 95 94, 115 96, 121 108 C 113 119, 95 119, 87 109 Z"
              fill="#97D6F7"
            />
            <ellipse cx="106" cy="108" rx="6.2" ry="8.4" fill="#231D1A" />
            <circle cx="102" cy="103" r="3.4" fill="#FFFFFF" />
            <circle cx="110" cy="112" r="1.5" fill="#FFFFFF" />
          </g>
          <path
            d="M87 109 C 95 94, 115 96, 121 108 C 113 119, 95 119, 87 109 Z"
            stroke="#362519"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M87 109 L 81 105" stroke="#362519" strokeWidth="2.5" strokeLinecap="round" />

          {/* Right almond eye */}
          <g clipPath="url(#sagwa-right-eye-clip)">
            <path
              d="M143 108 C 149 96, 169 94, 177 109 C 169 119, 151 119, 143 108 Z"
              fill="#97D6F7"
            />
            <ellipse cx="158" cy="108" rx="6.2" ry="8.4" fill="#231D1A" />
            <circle cx="154" cy="103" r="3.4" fill="#FFFFFF" />
            <circle cx="162" cy="112" r="1.5" fill="#FFFFFF" />
          </g>
          <path
            d="M143 108 C 149 96, 169 94, 177 109 C 169 119, 151 119, 143 108 Z"
            stroke="#362519"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M177 109 L 183 105" stroke="#362519" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}

      {/* Subtle rosy blush on cheek edges */}
      <ellipse cx="91" cy="124" rx="7.5" ry="4" fill="#F2A4B2" opacity="0.55" />
      <ellipse cx="173" cy="124" rx="7.5" ry="4" fill="#F2A4B2" opacity="0.55" />

      {/* Sweet triangular nose & delicate pale smile line */}
      <path
        d="M126 121 H 138 L 132 128 Z"
        fill="#4A3022"
        stroke="#362217"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M119 131 C 123 136.5, 129 136, 132 129 C 135 136, 141 136.5, 145 131"
        stroke="#FFF8EE"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Fine delicate animated-style whiskers on both sides */}
      <path
        d="M84 117 Q 62 113 42 112 M82 124 Q 60 124 40 126 M84 131 Q 64 136 48 140"
        stroke="#594131"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M180 117 Q 202 113 222 112 M182 124 Q 204 124 224 126 M180 131 Q 200 136 216 140"
        stroke="#594131"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const SAGWA_LINES = [
  'Meow! Want to paint a story?',
  'Purr... golden afternoon!',
  'Catch the blossom petals!',
  'Let’s play by the lotus pond!',
];

export function PageFourSagwa(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [petCount, setPetCount] = useState(0);
  const [sagwaExcited, setSagwaExcited] = useState(false);
  const [lanternGlow, setLanternGlow] = useState<[boolean, boolean]>([false, false]);
  const [scrollPainted, setScrollPainted] = useState(false);
  const [petalBurstKey, setPetalBurstKey] = useState(0);
  const [pondRippleKey, setPondRippleKey] = useState(0);
  const [speechText, setSpeechText] = useState<string | null>(null);

  const handlePetSagwa = () => {
    playPurrMeow();
    const nextCount = petCount + 1;
    setPetCount(nextCount);
    setSagwaExcited(true);
    setSpeechText(SAGWA_LINES[nextCount % SAGWA_LINES.length]);
    window.setTimeout(() => setSagwaExcited(false), 900);
  };

  const handleToggleLantern = (index: 0 | 1) => {
    playSoftChime(index === 0 ? [523, 659, 784] : [587, 740, 880], 0.14, 'sine');
    setLanternGlow((prev) => {
      const next: [boolean, boolean] = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const handleBrushScroll = () => {
    playSoftChime([392, 494, 587, 784], 0.12, 'triangle');
    setScrollPainted((prev) => !prev);
    setSpeechText(!scrollPainted ? 'Look at that brushwork!' : 'Ready for a fresh stroke!');
  };

  const handleBlossomClick = () => {
    playGentlePop();
    setPetalBurstKey((k) => k + 1);
  };

  const handlePondClick = () => {
    playSoftChime([660, 523], 0.15, 'sine');
    setPondRippleKey((k) => k + 1);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F8E4BA]">
      {/* Full-color storybook courtyard illustration */}
      <img
        src={courtyardBg}
        alt="Sunlit Chinese palace courtyard with bamboo, moon gate, cherry blossoms, and lotus pond"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
      />

      {/* Interactive Hanging Red Silk Lanterns */}
      {[0, 1].map((idx) => {
        const isLit = lanternGlow[idx as 0 | 1];
        const posClass =
          idx === 0 ? 'left-[8%] sm:left-[12%] top-0' : 'right-[8%] sm:right-[13%] top-0';
        return (
          <motion.button
            key={idx}
            type="button"
            onClick={() => handleToggleLantern(idx as 0 | 1)}
            aria-label={`Toggle lantern ${idx + 1} glow`}
            title="Tap the lantern to glow!"
            animate={
              isLit && !prefersReducedMotion
                ? { rotate: [-6, 6, -4, 4, 0] }
                : !prefersReducedMotion
                  ? { rotate: [-2, 2, -2] }
                  : undefined
            }
            transition={{
              duration: isLit ? 1.1 : 5.2 + idx * 0.6,
              repeat: isLit ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            style={{ originX: '50%', originY: '0%' }}
            className={`absolute z-20 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFF3C4] ${posClass}`}
          >
            <span className="h-9 w-[2px] bg-[#6B2D18] sm:h-12" />
            <span
              className={`relative flex h-16 w-14 flex-col items-center justify-between rounded-[48%] border-2 border-[#7C1D1D] py-1.5 transition-all duration-300 sm:h-20 sm:w-16 ${
                isLit
                  ? 'bg-gradient-to-b from-[#FFDE7A] via-[#FF7C54] to-[#E53935] shadow-[0_0_32px_rgba(255,214,102,0.95)]'
                  : 'bg-gradient-to-b from-[#EE5A45] to-[#C62828] shadow-md'
              }`}
            >
              <span className="h-1.5 w-7 rounded-sm bg-[#EBB844]" />
              <span className="h-7 w-7 rounded-full border border-[#FFD166]/45" />
              <span className="h-1.5 w-7 rounded-sm bg-[#EBB844]" />
            </span>
            <span className="h-5 w-1 rounded-full bg-[#F5C042]" />
          </motion.button>
        );
      })}

      {/* Interactive Cherry Blossom Shower trigger */}
      <button
        type="button"
        onClick={handleBlossomClick}
        aria-label="Shake cherry blossoms"
        title="Tap the blossoms!"
        className="absolute right-[18%] top-[6%] z-20 h-20 w-28 rounded-full cursor-pointer sm:h-28 sm:w-44"
      />
      <AnimatePresence>
        {petalBurstKey > 0 && (
          <div key={petalBurstKey} className="pointer-events-none absolute inset-0 z-15 overflow-hidden">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((p) => (
              <motion.span
                key={p}
                initial={{
                  x: `${52 + (p % 5) * 9}%`,
                  y: '10%',
                  opacity: 0.95,
                  rotate: 0,
                  scale: 0.9 + (p % 3) * 0.2,
                }}
                animate={{
                  x: `${28 + p * 6}%`,
                  y: '95%',
                  opacity: 0,
                  rotate: 220 + p * 40,
                }}
                transition={{ duration: 2.8 + (p % 4) * 0.45, ease: 'easeOut' }}
                className="absolute h-3 w-4 rounded-[80%_20%_80%_20%] bg-[#F9B4C6] shadow-sm"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Interactive Calligraphy Scroll & Brush (left terrace) */}
      <motion.button
        type="button"
        onClick={handleBrushScroll}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        aria-label="Tap calligraphy scroll to paint"
        title="Tap the scroll to paint!"
        className="absolute bottom-[10%] left-[8%] z-20 w-28 rounded-lg border-2 border-[#C7A16B] bg-[#FFF8E7]/95 p-2 shadow-[0_10px_20px_rgba(62,40,22,0.22)] sm:bottom-[12%] sm:left-[11%] sm:w-36 cursor-pointer"
      >
        <div className="mb-1 flex items-center justify-between">
          <span className="h-1.5 w-full rounded-full bg-[#A26D3D]" />
        </div>
        <svg viewBox="0 0 100 54" className="h-10 w-full sm:h-12" fill="none">
          <rect x="2" y="2" width="96" height="50" rx="3" fill="#FFFDF5" stroke="#E4D2AF" />
          <motion.path
            d="M16 36 C 28 10, 44 46, 58 20 C 66 8, 76 34, 86 22"
            stroke="#2D2622"
            strokeWidth="4.2"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: scrollPainted ? 1 : 0.12, opacity: scrollPainted ? 1 : 0.35 }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
          />
          {scrollPainted && (
            <motion.circle
              cx="84"
              cy="40"
              r="5"
              fill="#D93B3B"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
            />
          )}
        </svg>
        <div className="mt-1 flex items-center justify-between">
          <span className="font-mono text-[9px] font-semibold text-[#6F4C2E]">
            {scrollPainted ? 'Tap to clear' : 'Tap to paint'}
          </span>
          <span className="h-2.5 w-2.5 rounded-full bg-[#D93B3B]" />
        </div>
      </motion.button>

      {/* Interactive Lotus Pond Ripple trigger */}
      <button
        type="button"
        onClick={handlePondClick}
        aria-label="Tap lotus pond to make ripples"
        title="Tap the pond!"
        className="absolute bottom-2 right-4 z-20 h-24 w-44 rounded-full cursor-pointer sm:h-28 sm:w-56"
      >
        <AnimatePresence>
          {pondRippleKey > 0 && (
            <motion.span
              key={pondRippleKey}
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFFFFF]"
            />
          )}
        </AnimatePresence>
      </button>

      {/* Center Interactive Sagwa Character */}
      <div className="relative z-20 mt-10 flex flex-col items-center sm:mt-12">
        <AnimatePresence mode="wait">
          {speechText && (
            <motion.div
              key={speechText + petCount}
              initial={{ opacity: 0, y: 8, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              className="mb-1 rounded-2xl border border-[#DFC9A4] bg-[#FFFDF8]/95 px-3.5 py-1.5 font-display text-sm font-semibold text-[#4A2E1B] shadow-md"
            >
              {speechText}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handlePetSagwa}
          animate={
            sagwaExcited && !prefersReducedMotion
              ? { y: [0, -18, 0, -8, 0], scale: [1, 1.07, 1] }
              : { y: [0, -4, 0] }
          }
          transition={{
            duration: sagwaExcited ? 0.55 : 4.2,
            repeat: sagwaExcited ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          aria-label="Pet Sagwa the Siamese cat"
          title="Tap Sagwa!"
          className="relative w-40 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFF3C4] sm:w-52 lg:w-56"
        >
          <SagwaIllustration
            excited={sagwaExcited}
            mood={scrollPainted ? 'calligraphy' : sagwaExcited ? 'happy' : 'idle'}
            reducedMotion={Boolean(prefersReducedMotion)}
          />
        </motion.button>
      </div>

      {/* Stacked corner title balloons */}
      <div className="pointer-events-none absolute left-4 top-3 z-20 flex flex-col items-start gap-1.5">
        <div className="rounded-full border border-[#E2D9C8] bg-white/95 px-3 py-1 shadow-sm backdrop-blur-[2px]">
          <p className="font-display text-xs font-semibold tracking-tight text-[#2C241D] sm:text-[13px]">
            Some of Sana&rsquo;s Interests:
          </p>
        </div>
        <div className="rounded-lg border border-[#E6CE9E]/80 bg-[#FFF9ED]/90 px-3 py-1.5 shadow-sm backdrop-blur-[2px]">
          <p className="font-display text-sm font-semibold text-[#4B2D18] sm:text-base">
            Sagwa
          </p>
          <p className="font-mono text-[10px] text-[#84623F]">
            Tap cat, lanterns &amp; scroll
          </p>
        </div>
      </div>
    </div>
  );
}
