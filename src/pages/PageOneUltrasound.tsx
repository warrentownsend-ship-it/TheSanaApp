import { motion, useReducedMotion } from 'motion/react';
import type { ScrapbookPageProps } from '../types/scrapbook';

const ULTRASOUND_VIDEO_SRC = '/assets/aistudio/SanaUltrasound_93962a8f.mp4';

/* Cute pastel die-cut smiley sticker */
function SmileySticker({
  color,
  cheekColor = '#F497A9',
  size = 44,
  variant = 'happy',
  className = '',
  rotate = 0,
}: {
  color: string;
  cheekColor?: string;
  size?: number;
  variant?: 'happy' | 'wink' | 'blush';
  className?: string;
  rotate?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`select-none drop-shadow-[0_3px_6px_rgba(68,52,40,0.16)] ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {/* Die-cut white sticker rim */}
      <circle cx="32" cy="32" r="30" fill="#FFFFFF" />
      <circle cx="32" cy="32" r="25.5" fill={color} stroke="#594538" strokeWidth="2.2" />
      {/* Rosy cheeks */}
      <ellipse cx="18.5" cy="36.5" rx="4.5" ry="2.8" fill={cheekColor} opacity="0.65" />
      <ellipse cx="45.5" cy="36.5" rx="4.5" ry="2.8" fill={cheekColor} opacity="0.65" />
      {/* Eyes */}
      {variant === 'wink' ? (
        <>
          <circle cx="22.5" cy="27" r="3" fill="#4C3B30" />
          <circle cx="21.5" cy="25.8" r="1" fill="#FFFFFF" />
          <path
            d="M38 27.5C39.2 24.8 43.2 24.8 44.5 27.5"
            stroke="#4C3B30"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : variant === 'blush' ? (
        <>
          <path
            d="M19.5 28C20.8 24.8 24.6 24.8 25.8 28"
            stroke="#4C3B30"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M38.2 28C39.4 24.8 43.2 24.8 44.5 28"
            stroke="#4C3B30"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="22.5" cy="27" r="3.1" fill="#4C3B30" />
          <circle cx="21.5" cy="25.8" r="1.05" fill="#FFFFFF" />
          <circle cx="41.5" cy="27" r="3.1" fill="#4C3B30" />
          <circle cx="40.5" cy="25.8" r="1.05" fill="#FFFFFF" />
        </>
      )}
      {/* Smile */}
      <path
        d="M23 36.5C25.2 42.2 38.8 42.2 41 36.5"
        stroke="#4C3B30"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Plush Teddy Bear illustration (background left) */
function PlushTeddyBear({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 210"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Ears */}
      <circle cx="46" cy="48" r="24" fill="#D9A87E" stroke="#6B4C35" strokeWidth="3.2" />
      <circle cx="46" cy="48" r="12" fill="#F2C8CE" />
      <circle cx="134" cy="48" r="24" fill="#D9A87E" stroke="#6B4C35" strokeWidth="3.2" />
      <circle cx="134" cy="48" r="12" fill="#F2C8CE" />
      {/* Body */}
      <ellipse cx="90" cy="154" rx="54" ry="48" fill="#D9A87E" stroke="#6B4C35" strokeWidth="3.2" />
      <ellipse cx="90" cy="158" rx="31" ry="30" fill="#FBF1E4" />
      {/* Arms */}
      <ellipse
        cx="38"
        cy="138"
        rx="18"
        ry="26"
        transform="rotate(24 38 138)"
        fill="#D9A87E"
        stroke="#6B4C35"
        strokeWidth="3.2"
      />
      <ellipse
        cx="142"
        cy="138"
        rx="18"
        ry="26"
        transform="rotate(-24 142 138)"
        fill="#D9A87E"
        stroke="#6B4C35"
        strokeWidth="3.2"
      />
      {/* Feet */}
      <ellipse cx="56" cy="190" rx="22" ry="15" fill="#D9A87E" stroke="#6B4C35" strokeWidth="3.2" />
      <ellipse cx="56" cy="190" rx="11" ry="7.5" fill="#F2C8CE" />
      <ellipse cx="124" cy="190" rx="22" ry="15" fill="#D9A87E" stroke="#6B4C35" strokeWidth="3.2" />
      <ellipse cx="124" cy="190" rx="11" ry="7.5" fill="#F2C8CE" />
      {/* Head */}
      <ellipse cx="90" cy="82" rx="52" ry="46" fill="#E0B189" stroke="#6B4C35" strokeWidth="3.2" />
      {/* Snout */}
      <ellipse cx="90" cy="96" rx="20" ry="15" fill="#FBF1E4" />
      {/* Blush */}
      <ellipse cx="58" cy="92" rx="9" ry="5.5" fill="#F2A9B5" opacity="0.65" />
      <ellipse cx="122" cy="92" rx="9" ry="5.5" fill="#F2A9B5" opacity="0.65" />
      {/* Button eyes */}
      <circle cx="70" cy="76" r="5.5" fill="#4B3629" />
      <circle cx="68.3" cy="74" r="1.8" fill="#FFFFFF" />
      <circle cx="110" cy="76" r="5.5" fill="#4B3629" />
      <circle cx="108.3" cy="74" r="1.8" fill="#FFFFFF" />
      {/* Nose & smile */}
      <ellipse cx="90" cy="90" rx="6.5" ry="4.5" fill="#5D3E2C" />
      <path d="M90 94.5V100" stroke="#5D3E2C" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M80 99C83 104 87 104 90 100C93 104 97 104 100 99"
        stroke="#5D3E2C"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Cute pastel bow */}
      <path d="M90 124L72 115C68 119 68 129 72 133L90 124Z" fill="#9FD3B8" stroke="#516F5F" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M90 124L108 115C112 119 112 129 108 133L90 124Z" fill="#9FD3B8" stroke="#516F5F" strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="90" cy="124" r="5.5" fill="#BBE3CE" stroke="#516F5F" strokeWidth="2.2" />
    </svg>
  );
}

/* Plush Bunny illustration (background right) */
function PlushBunny({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 170 220"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Long floppy ears */}
      <ellipse
        cx="58"
        cy="48"
        rx="18"
        ry="42"
        transform="rotate(-12 58 48)"
        fill="#F4ECE1"
        stroke="#6B5A4E"
        strokeWidth="3"
      />
      <ellipse
        cx="59"
        cy="50"
        rx="9"
        ry="27"
        transform="rotate(-12 59 50)"
        fill="#F6C8D0"
      />
      <ellipse
        cx="112"
        cy="48"
        rx="18"
        ry="42"
        transform="rotate(14 112 48)"
        fill="#F4ECE1"
        stroke="#6B5A4E"
        strokeWidth="3"
      />
      <ellipse
        cx="111"
        cy="50"
        rx="9"
        ry="27"
        transform="rotate(14 111 50)"
        fill="#F6C8D0"
      />
      {/* Body */}
      <ellipse cx="85" cy="166" rx="48" ry="44" fill="#F4ECE1" stroke="#6B5A4E" strokeWidth="3" />
      <ellipse cx="85" cy="170" rx="28" ry="26" fill="#FFFFFF" />
      {/* Paws */}
      <ellipse
        cx="40"
        cy="154"
        rx="14"
        ry="22"
        transform="rotate(26 40 154)"
        fill="#F4ECE1"
        stroke="#6B5A4E"
        strokeWidth="3"
      />
      <ellipse
        cx="130"
        cy="154"
        rx="14"
        ry="22"
        transform="rotate(-26 130 154)"
        fill="#F4ECE1"
        stroke="#6B5A4E"
        strokeWidth="3"
      />
      <ellipse cx="56" cy="200" rx="19" ry="13" fill="#F4ECE1" stroke="#6B5A4E" strokeWidth="3" />
      <ellipse cx="114" cy="200" rx="19" ry="13" fill="#F4ECE1" stroke="#6B5A4E" strokeWidth="3" />
      {/* Head */}
      <ellipse cx="85" cy="100" rx="47" ry="42" fill="#F8F2E9" stroke="#6B5A4E" strokeWidth="3" />
      {/* Rosy cheeks */}
      <ellipse cx="56" cy="110" rx="8.5" ry="5" fill="#F4A8B8" opacity="0.65" />
      <ellipse cx="114" cy="110" rx="8.5" ry="5" fill="#F4A8B8" opacity="0.65" />
      {/* Eyes */}
      <circle cx="68" cy="96" r="5" fill="#4B3B31" />
      <circle cx="66.5" cy="94.2" r="1.7" fill="#FFFFFF" />
      <circle cx="102" cy="96" r="5" fill="#4B3B31" />
      <circle cx="100.5" cy="94.2" r="1.7" fill="#FFFFFF" />
      {/* Little triangle nose & smile */}
      <path d="M80 105H90L85 111L80 105Z" fill="#EC9AA9" />
      <path
        d="M77 113C80 117 83 116 85 112.5C87 116 90 117 93 113"
        stroke="#6B5A4E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Lavender collar ribbon */}
      <path d="M85 139L69 132C66 136 66 144 69 147L85 139Z" fill="#C9B6E4" stroke="#6E5A8B" strokeWidth="2.1" strokeLinejoin="round" />
      <path d="M85 139L101 132C104 136 104 144 101 147L85 139Z" fill="#C9B6E4" stroke="#6E5A8B" strokeWidth="2.1" strokeLinejoin="round" />
      <circle cx="85" cy="139" r="5" fill="#DCCFF0" stroke="#6E5A8B" strokeWidth="2.1" />
    </svg>
  );
}

/* Plush Duckling illustration (lower-right accent) */
function PlushDuckling({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130 130"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Tuft */}
      <path
        d="M62 24C59 12 69 11 67 23C73 14 78 19 72 26"
        stroke="#8B6F3A"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Body */}
      <ellipse cx="65" cy="88" rx="40" ry="32" fill="#FDE592" stroke="#8B6F3A" strokeWidth="3" />
      {/* Wings */}
      <ellipse
        cx="27"
        cy="86"
        rx="12"
        ry="18"
        transform="rotate(24 27 86)"
        fill="#FCE07E"
        stroke="#8B6F3A"
        strokeWidth="2.8"
      />
      <ellipse
        cx="103"
        cy="86"
        rx="12"
        ry="18"
        transform="rotate(-24 103 86)"
        fill="#FCE07E"
        stroke="#8B6F3A"
        strokeWidth="2.8"
      />
      {/* Head */}
      <circle cx="65" cy="52" r="32" fill="#FEEA9F" stroke="#8B6F3A" strokeWidth="3" />
      {/* Blush */}
      <ellipse cx="44" cy="58" rx="7" ry="4.5" fill="#F4A4A4" opacity="0.6" />
      <ellipse cx="86" cy="58" rx="7" ry="4.5" fill="#F4A4A4" opacity="0.6" />
      {/* Eyes */}
      <circle cx="53" cy="49" r="4.2" fill="#4B3A26" />
      <circle cx="51.7" cy="47.6" r="1.4" fill="#FFFFFF" />
      <circle cx="77" cy="49" r="4.2" fill="#4B3A26" />
      <circle cx="75.7" cy="47.6" r="1.4" fill="#FFFFFF" />
      {/* Beak */}
      <ellipse cx="65" cy="58" rx="10" ry="6.5" fill="#F5A86E" stroke="#8B6F3A" strokeWidth="2.3" />
      <path d="M58 58H72" stroke="#8B6F3A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* Plush Sleepy Elephant (upper-left soft background) */
function PlushElephant({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 140"
      fill="none"
      aria-hidden="true"
      className={`select-none ${className}`}
    >
      {/* Big ears */}
      <ellipse cx="34" cy="64" rx="26" ry="30" fill="#B9CBE0" stroke="#53687E" strokeWidth="2.8" />
      <ellipse cx="34" cy="66" rx="16" ry="20" fill="#F3CBD3" />
      <ellipse cx="116" cy="64" rx="26" ry="30" fill="#B9CBE0" stroke="#53687E" strokeWidth="2.8" />
      <ellipse cx="116" cy="66" rx="16" ry="20" fill="#F3CBD3" />
      {/* Head */}
      <circle cx="75" cy="68" r="38" fill="#C9D8EA" stroke="#53687E" strokeWidth="2.8" />
      {/* Sweet smiling eyes */}
      <path d="M56 62C58.5 57.5 63.5 57.5 66 62" stroke="#455568" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M84 62C86.5 57.5 91.5 57.5 94 62" stroke="#455568" strokeWidth="2.6" strokeLinecap="round" />
      {/* Blush */}
      <ellipse cx="52" cy="72" rx="6.5" ry="4" fill="#F2A9B5" opacity="0.65" />
      <ellipse cx="98" cy="72" rx="6.5" ry="4" fill="#F2A9B5" opacity="0.65" />
      {/* Curled trunk */}
      <path
        d="M68 72C68 88 73 102 82 103C89 104 93 99 90 93C87 88 81 92 80 86C79 80 82 76 82 72"
        fill="#C9D8EA"
        stroke="#53687E"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Body peek */}
      <ellipse cx="75" cy="122" rx="34" ry="22" fill="#B9CBE0" stroke="#53687E" strokeWidth="2.8" />
    </svg>
  );
}

export function PageOneUltrasound(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden px-4 py-6 sm:px-8"
      style={{
        background:
          'radial-gradient(circle at 18% 22%, #FFF3E2 0%, transparent 42%), radial-gradient(circle at 82% 18%, #FCE9EE 0%, transparent 44%), radial-gradient(circle at 50% 90%, #EAF4EE 0%, transparent 48%), #FCF8F2',
      }}
    >
      {/* Subtle polka-dot scrapbook paper backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(#E5D7C6 1.3px, transparent 1.3px), radial-gradient(#EFCBD3 1.1px, transparent 1.1px)',
          backgroundSize: '34px 34px',
          backgroundPosition: '0 0, 17px 17px',
        }}
      />

      {/* Festive Top Bunting & Curling Streamers SVG layer */}
      <svg
        viewBox="0 0 920 560"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {/* Top celebratory bunting cord */}
        <path
          d="M-10 26 Q 230 90 460 32 Q 690 90 930 26"
          stroke="#C5B09B"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Left bunting flags */}
        <path d="M58 46 L94 56 L68 90 Z" fill="#F6B8C5" stroke="#CF8394" strokeWidth="1.2" />
        <path d="M126 60 L164 66 L142 103 Z" fill="#FBE08C" stroke="#D1B258" strokeWidth="1.2" />
        <path d="M198 67 L236 69 L217 107 Z" fill="#B5DFCA" stroke="#76A891" strokeWidth="1.2" />
        <path d="M270 65 L307 61 L293 100 Z" fill="#B8D6F0" stroke="#7CA3C4" strokeWidth="1.2" />
        <path d="M342 54 L378 46 L368 85 Z" fill="#F7C7A5" stroke="#CA936C" strokeWidth="1.2" />
        {/* Right bunting flags */}
        <path d="M542 46 L578 54 L552 85 Z" fill="#F6B8C5" stroke="#CF8394" strokeWidth="1.2" />
        <path d="M613 61 L650 65 L627 100 Z" fill="#D4C2EC" stroke="#9B83BE" strokeWidth="1.2" />
        <path d="M684 69 L722 67 L703 107 Z" fill="#FBE08C" stroke="#D1B258" strokeWidth="1.2" />
        <path d="M756 66 L794 60 L778 103 Z" fill="#B5DFCA" stroke="#76A891" strokeWidth="1.2" />
        <path d="M826 56 L862 46 L852 90 Z" fill="#B8D6F0" stroke="#7CA3C4" strokeWidth="1.2" />

        {/* Swirling pastel streamers — left side */}
        <path
          d="M16 0 C 56 48, -14 98, 44 152 C 96 198, 12 246, 62 308 C 98 352, 24 410, 74 474"
          stroke="#F4A9B8"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M84 0 C 48 56, 122 92, 74 150 C 30 202, 118 252, 68 322 C 36 368, 112 418, 86 490"
          stroke="#F8DC81"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M148 0 C 186 44, 112 96, 154 148 C 194 198, 118 238, 152 292"
          stroke="#9ED6BC"
          strokeWidth="7.5"
          strokeLinecap="round"
          opacity="0.68"
        />

        {/* Swirling pastel streamers — right side */}
        <path
          d="M904 0 C 864 48, 934 102, 876 156 C 824 202, 908 254, 858 316 C 822 360, 896 420, 846 486"
          stroke="#9FC6EA"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M836 0 C 874 52, 796 96, 844 152 C 888 204, 800 250, 852 320 C 882 362, 808 424, 834 494"
          stroke="#F6B89B"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M772 0 C 734 48, 808 98, 766 150 C 728 198, 802 242, 768 296"
          stroke="#CEB9EA"
          strokeWidth="7.5"
          strokeLinecap="round"
          opacity="0.68"
        />

        {/* Gentle curling confetti ribbons floating around frame */}
        <path d="M210 140 C 228 130, 236 156, 254 146" stroke="#F4A9B8" strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />
        <path d="M686 138 C 702 126, 712 152, 728 142" stroke="#F8DC81" strokeWidth="4.5" strokeLinecap="round" opacity="0.8" />
        <path d="M180 416 C 198 402, 212 432, 232 418" stroke="#9FC6EA" strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />
        <path d="M694 422 C 712 408, 726 436, 744 424" stroke="#9ED6BC" strokeWidth="4.5" strokeLinecap="round" opacity="0.75" />

        {/* Subtle pastel confetti dots */}
        <circle cx="242" cy="196" r="4.5" fill="#F6B8C5" opacity="0.8" />
        <circle cx="198" cy="288" r="3.8" fill="#F8DC81" opacity="0.85" />
        <circle cx="712" cy="204" r="4.5" fill="#9ED6BC" opacity="0.8" />
        <circle cx="732" cy="306" r="3.8" fill="#F6B89B" opacity="0.8" />
        <circle cx="268" cy="492" r="4.2" fill="#CEB9EA" opacity="0.78" />
        <circle cx="654" cy="498" r="4.2" fill="#F6B8C5" opacity="0.78" />
        <circle cx="460" cy="524" r="3.5" fill="#F8DC81" opacity="0.85" />
      </svg>

      {/* Background Cartoon Stuffed Animals */}
      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [-8, -5.5, -8] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-2 top-16 z-0 hidden w-24 opacity-90 sm:left-4 sm:block sm:w-28 lg:left-7 lg:w-32"
      >
        <PlushElephant className="h-auto w-full drop-shadow-[0_6px_12px_rgba(68,52,40,0.12)]" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0], rotate: [7, 9.5, 7] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
        className="pointer-events-none absolute right-2 top-20 z-0 hidden w-24 opacity-95 sm:right-4 sm:block sm:w-28 lg:right-6 lg:w-36"
      >
        <PlushBunny className="h-auto w-full drop-shadow-[0_6px_14px_rgba(68,52,40,0.14)]" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -4, 0], rotate: [-4, -1.5, -4] }}
        transition={{ duration: 6.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
        className="pointer-events-none absolute -bottom-3 left-1 z-0 w-24 opacity-95 sm:left-4 sm:w-32 lg:left-8 lg:w-40"
      >
        <PlushTeddyBear className="h-auto w-full drop-shadow-[0_6px_14px_rgba(68,52,40,0.14)]" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [6, 3.5, 6] }}
        transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="pointer-events-none absolute -bottom-2 right-2 z-0 w-20 opacity-95 sm:right-6 sm:w-24 lg:right-12 lg:w-28"
      >
        <PlushDuckling className="h-auto w-full drop-shadow-[0_6px_12px_rgba(68,52,40,0.13)]" />
      </motion.div>

      {/* Cute Smiley Stickers framing the page */}
      <SmileySticker
        color="#FFE280"
        size={46}
        variant="happy"
        rotate={-12}
        className="pointer-events-none absolute left-[17%] top-12 z-20 hidden sm:block"
      />
      <SmileySticker
        color="#FFC8D4"
        size={40}
        variant="blush"
        rotate={14}
        className="pointer-events-none absolute right-[18%] top-11 z-20 hidden sm:block"
      />
      <SmileySticker
        color="#BFEAD3"
        size={38}
        variant="wink"
        rotate={-10}
        className="pointer-events-none absolute left-[14%] bottom-20 z-20 hidden md:block"
      />
      <SmileySticker
        color="#C2E0FA"
        size={42}
        variant="happy"
        rotate={11}
        className="pointer-events-none absolute right-[15%] bottom-24 z-20 hidden md:block"
      />
      {/* Mobile-friendly pair near top corners */}
      <SmileySticker
        color="#FFE280"
        size={34}
        variant="happy"
        rotate={-10}
        className="pointer-events-none absolute left-3 top-6 z-20 sm:hidden"
      />
      <SmileySticker
        color="#FFC8D4"
        size={34}
        variant="blush"
        rotate={12}
        className="pointer-events-none absolute right-3 top-6 z-20 sm:hidden"
      />

      {/* Centerpiece Keepsake Video Card */}
      <div className="relative z-10 flex w-full max-w-[490px] flex-col items-center">
        {/* Pastel washi tape strips holding the frame onto the scrapbook page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-7 z-20 h-6 w-20 -rotate-12 rounded-[2px] bg-[#F6BAC8]/85 shadow-sm"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 right-7 z-20 h-6 w-20 rotate-12 rounded-[2px] bg-[#B4DFCA]/85 shadow-sm"
        />

        <div className="w-full rounded-[14px] border border-[#E5D9C8] bg-[#FFFFFF] p-3 pb-3.5 shadow-[0_18px_42px_-16px_rgba(68,52,40,0.32),0_4px_10px_rgba(68,52,40,0.08)] sm:p-3.5 sm:pb-4">
          {/* Ultrasound Video Viewport */}
          <div className="relative mx-auto aspect-[4/3] w-full max-h-[280px] overflow-hidden rounded-[8px] border border-[#2B2620] bg-[#0B0B0C] shadow-inner sm:max-h-[325px] lg:max-h-[355px]">
            <video
              src={ULTRASOUND_VIDEO_SRC}
              controls
              playsInline
              preload="metadata"
              aria-label="Sana's ultrasound video from April 28, 1994"
              className="h-full w-full bg-black object-contain"
            />
          </div>

          {/* Warm handwritten-style keepsake caption strip */}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-1">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#2A231C] sm:text-xl">
              Sana&rsquo;s First Hello
            </h2>
            <p className="font-mono text-[11px] font-medium text-[#7A6A58] tabular-nums">
              April 28, 1994
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
