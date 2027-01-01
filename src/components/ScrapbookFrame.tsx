import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { MusicTrack } from '../types/music';
import { SCRAPBOOK_PAGES } from '../pages/scrapbookPages';

interface ScrapbookFrameProps {
  tracks: MusicTrack[];
  activeTrackId: string | null;
  isPlaying: boolean;
  onPlayTrack: (trackId: string) => void;
  onOpenPlayer: () => void;
}

const pageTurnVariants = {
  enter: (direction: number) => ({
    x: direction >= 0 ? '100%' : '-100%',
    rotateY: direction >= 0 ? 14 : -14,
    opacity: 0.92,
    zIndex: 2,
  }),
  center: {
    x: '0%',
    rotateY: 0,
    opacity: 1,
    zIndex: 2,
  },
  exit: (direction: number) => ({
    x: direction >= 0 ? '-100%' : '100%',
    rotateY: direction >= 0 ? -14 : 14,
    opacity: 0.55,
    zIndex: 1,
  }),
};

const reducedMotionVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export function ScrapbookFrame({
  tracks,
  activeTrackId,
  isPlaying,
  onPlayTrack,
  onOpenPlayer,
}: ScrapbookFrameProps) {
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isTurning, setIsTurning] = useState(false);
  const turnTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  const totalPages = SCRAPBOOK_PAGES.length;
  const safeIndex = Math.min(Math.max(currentIndex, 0), Math.max(totalPages - 1, 0));
  const activePage = SCRAPBOOK_PAGES[safeIndex];
  const hasPrev = safeIndex > 0;
  const hasNext = safeIndex < totalPages - 1;

  const turnToIndex = useCallback(
    (targetIndex: number) => {
      if (isTurning) return;
      if (targetIndex < 0 || targetIndex >= totalPages || targetIndex === safeIndex) {
        return;
      }
      setDirection(targetIndex > safeIndex ? 1 : -1);
      setIsTurning(true);
      setCurrentIndex(targetIndex);
      if (turnTimerRef.current) {
        window.clearTimeout(turnTimerRef.current);
      }
      turnTimerRef.current = window.setTimeout(() => {
        setIsTurning(false);
      }, 520);
    },
    [isTurning, safeIndex, totalPages],
  );

  const handlePrev = useCallback(() => {
    turnToIndex(safeIndex - 1);
  }, [safeIndex, turnToIndex]);

  const handleNext = useCallback(() => {
    turnToIndex(safeIndex + 1);
  }, [safeIndex, turnToIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrev, handleNext]);

  if (!activePage) return null;

  const ActivePageComponent = activePage.Component;

  return (
    <section aria-label="Scrapbook Pages Frame" className="w-full">
      {/* [Left Arrow]  [Scrapbook Frame]  [Right Arrow] */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Outside Left Arrow (Previous Page) */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={!hasPrev || isTurning}
          aria-label="Previous page"
          title={hasPrev ? 'Previous page' : 'First page'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4CBB9] bg-[#FCFBF8] text-[#2B261F] shadow-sm transition-all duration-150 hover:bg-[#EFE9DC] hover:border-[#B9AC96] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4F41] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-[#FCFBF8] disabled:hover:border-[#D4CBB9] sm:h-12 sm:w-12 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </button>

        {/* Outer Frame — all page turns are strictly clipped inside this viewport */}
        <div className="relative min-w-0 flex-1 rounded-[16px] border border-[#CEC3AF] bg-[#E8E0D1] p-2.5 shadow-[0_14px_38px_-18px_rgba(34,31,26,0.34),0_2px_6px_rgba(34,31,26,0.08)] sm:p-4">
          <div
            className="relative h-[460px] w-full overflow-hidden rounded-[10px] border border-[#D7CEBC] bg-[#DDD4C4] sm:h-[520px] lg:h-[560px]"
            style={{ perspective: '1400px' }}
          >
            <AnimatePresence
              initial={false}
              custom={direction}
              mode="sync"
              onExitComplete={() => setIsTurning(false)}
            >
              <motion.div
                key={activePage.id}
                custom={direction}
                variants={prefersReducedMotion ? reducedMotionVariants : pageTurnVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: prefersReducedMotion ? 0.16 : 0.44,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onAnimationComplete={() => setIsTurning(false)}
                aria-label={`${activePage.label} (${safeIndex + 1} of ${totalPages})`}
                className="absolute inset-0 h-full w-full overflow-y-auto bg-[#FCFBF8] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7),0_0_24px_rgba(34,31,26,0.08)]"
              >
                <ActivePageComponent
                  pageNumber={safeIndex + 1}
                  totalPages={totalPages}
                  tracks={tracks}
                  activeTrackId={activeTrackId}
                  isPlaying={isPlaying}
                  onPlayTrack={onPlayTrack}
                  onOpenPlayer={onOpenPlayer}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Outside Right Arrow (Next Page) */}
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasNext || isTurning}
          aria-label="Next page"
          title={hasNext ? 'Next page' : 'Last page'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D4CBB9] bg-[#FCFBF8] text-[#2B261F] shadow-sm transition-all duration-150 hover:bg-[#EFE9DC] hover:border-[#B9AC96] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4F41] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-[#FCFBF8] disabled:hover:border-[#D4CBB9] sm:h-12 sm:w-12 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </button>
      </div>

      {/* Minimal quiet page counter below frame */}
      <div className="mt-3 text-center font-mono text-xs text-[#7B7263] tabular-nums">
        {safeIndex + 1} / {totalPages}
      </div>
    </section>
  );
}
