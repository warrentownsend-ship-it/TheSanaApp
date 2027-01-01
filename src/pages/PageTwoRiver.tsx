import { motion, useReducedMotion } from 'motion/react';
import riverBg from '../assets/images/heavenly_river_bg_1798652299516.jpg';
import type { ScrapbookPageProps } from '../types/scrapbook';

const BAPTISM_VIDEO_SRC = '/assets/aistudio/Copy_of_VID-20140614-00002_96e8aa92.mp4';

export function PageTwoRiver(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#EAF4FB] px-4 py-6 sm:px-8">
      {/* Full-bleed meandering river coming down from the clouds */}
      <img
        src={riverBg}
        alt="A serene meandering river descending from clouds with trees along its banks"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-top select-none"
      />

      {/* Top-to-bottom blinding bluish-white light veil whose opacity fades smoothly down the river */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion ? undefined : { opacity: [0.92, 1, 0.92] }
        }
        transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(244,251,255,0.94) 0%, rgba(214,239,255,0.68) 22%, rgba(210,236,255,0.34) 46%, rgba(224,244,255,0.10) 70%, rgba(255,255,255,0) 86%)',
        }}
      />

      {/* Intense central blinding bluish-white glow right at the river's cloud source */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { opacity: [0.88, 1, 0.88], scale: [1, 1.04, 1] }
        }
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[56%]"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 6%, rgba(255,255,255,1) 0%, rgba(228,246,255,0.94) 30%, rgba(190,229,255,0.52) 60%, rgba(190,229,255,0) 100%)',
        }}
      />

      {/* Soft diagonal sun-ray wash fading away down the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'conic-gradient(from 180deg at 50% -8%, transparent 132deg, rgba(235,248,255,0.55) 148deg, transparent 158deg, rgba(255,255,255,0.65) 174deg, transparent 186deg, rgba(225,245,255,0.5) 202deg, transparent 220deg)',
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 80%)',
          WebkitMaskImage:
            'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 80%)',
        }}
      />

      {/* Foreground Keepsake Video Card (matching Page 1's tactile frame) */}
      <div className="relative z-10 mt-6 flex w-full max-w-[460px] flex-col items-center sm:mt-10 lg:mt-12">
        {/* Soft pearlescent sky-blue washi tape strips */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-7 z-20 h-6 w-20 -rotate-12 rounded-[2px] bg-[#DCEFFD]/88 shadow-sm backdrop-blur-[1px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 right-7 z-20 h-6 w-20 rotate-12 rounded-[2px] bg-[#CDE8DC]/85 shadow-sm backdrop-blur-[1px]"
        />

        <div className="w-full rounded-[14px] border border-[#DCE8F0] bg-[#FFFFFF]/95 p-3 pb-3.5 shadow-[0_20px_46px_-18px_rgba(32,62,88,0.34),0_4px_12px_rgba(32,62,88,0.10)] backdrop-blur-[2px] sm:p-3.5 sm:pb-4">
          {/* Video Viewport */}
          <div className="relative mx-auto aspect-[4/3] w-full max-h-[260px] overflow-hidden rounded-[8px] border border-[#24323F] bg-[#0B0E12] shadow-inner sm:max-h-[300px] lg:max-h-[325px]">
            <video
              src={BAPTISM_VIDEO_SRC}
              controls
              playsInline
              preload="metadata"
              aria-label="Sana's baptism video from June 14, 2014"
              className="h-full w-full bg-black object-contain"
            />
          </div>

          {/* Warm keepsake caption strip */}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-1">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#1E2E3B] sm:text-xl">
              Sana&rsquo;s Baptism
            </h2>
            <p className="font-mono text-[11px] font-medium text-[#5A7285] tabular-nums">
              June 14, 2014
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
