import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, RotateCcw, Scissors, Sparkles } from 'lucide-react';
import type { ScrapbookPageProps } from '../types/scrapbook';
import { playSoftChime } from '../utils/playfulChime';

const COUPON_STORAGE_KEY = 'sana_page8_coupon_v1';

interface SavedCouponState {
  redeemed: boolean;
  redeemedAt: string | null;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotate: number;
  color: string;
  w: number;
  h: number;
  delay: number;
}

const CONFETTI_COLORS = ['#9C75B4', '#E89EB5', '#D6B16A', '#C8B0DA', '#F4C6D5', '#6E4B82'];

function loadCouponState(): SavedCouponState {
  try {
    const raw = window.localStorage.getItem(COUPON_STORAGE_KEY);
    if (!raw) return { redeemed: false, redeemedAt: null };
    const parsed = JSON.parse(raw) as Partial<SavedCouponState>;
    return {
      redeemed: Boolean(parsed.redeemed),
      redeemedAt: typeof parsed.redeemedAt === 'string' ? parsed.redeemedAt : null,
    };
  } catch {
    return { redeemed: false, redeemedAt: null };
  }
}

function saveCouponState(state: SavedCouponState) {
  try {
    window.localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function formatDateStamp(iso: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function CornerFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 38 C4 18, 18 4, 38 4"
        stroke="#C9A86A"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M9 32 C9 19, 19 9, 32 9"
        stroke="#D8B3C5"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="11" cy="11" r="2.2" fill="#E3A3B8" />
      <circle cx="18" cy="7.5" r="1.4" fill="#A985BC" />
      <circle cx="7.5" cy="18" r="1.4" fill="#A985BC" />
    </svg>
  );
}

export function PageEightCoupon(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [couponState, setCouponState] = useState<SavedCouponState>(() =>
    typeof window !== 'undefined' ? loadCouponState() : { redeemed: false, redeemedAt: null },
  );
  const [burstKey, setBurstKey] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  const formattedDate = useMemo(
    () => formatDateStamp(couponState.redeemedAt),
    [couponState.redeemedAt],
  );

  const confettiPieces = useMemo<ConfettiPiece[]>(() => {
    // Deterministic spread seeded per burst key
    return Array.from({ length: 34 }, (_, idx) => {
      const seed = (idx * 73 + burstKey * 31) % 100;
      const angle = ((idx / 34) * Math.PI * 2) + ((seed % 10) - 5) * 0.04;
      const distance = 110 + (seed % 5) * 34;
      return {
        id: idx,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance * 0.65 - 24,
        rotate: (seed % 2 === 0 ? 1 : -1) * (140 + seed * 2),
        color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
        w: 6 + (seed % 4),
        h: 4 + ((idx + seed) % 4),
        delay: (idx % 6) * 0.025,
      };
    });
  }, [burstKey]);

  useEffect(() => {
    if (!showBurst) return;
    const t = window.setTimeout(() => setShowBurst(false), 1250);
    return () => window.clearTimeout(t);
  }, [showBurst]);

  const handleRedeem = useCallback(() => {
    const next: SavedCouponState = {
      redeemed: true,
      redeemedAt: new Date().toISOString(),
    };
    setCouponState(next);
    saveCouponState(next);
    setBurstKey((k) => k + 1);
    setShowBurst(true);
    playSoftChime([523.25, 659.25, 783.99, 1046.5], 0.14, 'triangle');
  }, []);

  const handleReset = useCallback(() => {
    const next: SavedCouponState = { redeemed: false, redeemedAt: null };
    setCouponState(next);
    saveCouponState(next);
    setShowBurst(false);
    playSoftChime([392, 330], 0.08, 'sine');
  }, []);

  return (
    <div className="relative flex min-h-full w-full items-center justify-center overflow-hidden bg-[#F7F1F9] p-4 sm:p-6 lg:p-8">
      {/* Soft edge tint background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 12% 10%, rgba(169, 133, 188, 0.14) 0%, rgba(255,255,255,0) 70%), radial-gradient(60% 55% at 88% 90%, rgba(227, 163, 184, 0.16) 0%, rgba(255,255,255,0) 70%)',
        }}
      />

      {/* Full-page keepsake coupon ticket */}
      <div className="relative flex w-full max-w-[820px] flex-1 items-center justify-center">
        <div
          className="relative flex min-h-[410px] w-full flex-col justify-between overflow-visible rounded-[18px] border-2 border-dashed border-[#A889B8] bg-[#FFFDFB] p-2.5 shadow-[0_18px_42px_-20px_rgba(64,38,76,0.34),0_3px_10px_rgba(64,38,76,0.08)] sm:min-h-[455px] sm:p-3.5 lg:min-h-[488px]"
        >
          {/* Perforated semicircle ticket notches on left & right edges */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -left-[15px] z-20 h-7 w-7 -translate-y-1/2 rounded-full border-r-2 border-dashed border-[#A889B8] bg-[#F7F1F9] shadow-[inset_-3px_0_4px_rgba(64,38,76,0.06)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -right-[15px] z-20 h-7 w-7 -translate-y-1/2 rounded-full border-l-2 border-dashed border-[#A889B8] bg-[#F7F1F9] shadow-[inset_3px_0_4px_rgba(64,38,76,0.06)]"
          />

          {/* Inner delicate gold-framed certificate face */}
          <div
            className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[12px] border border-[#DFC79A] px-6 py-5 sm:px-10 sm:py-7"
            style={{
              background:
                'linear-gradient(180deg, #FFFFFF 0%, #FFFBF7 55%, #FDF6FA 100%)',
            }}
          >
            {/* Corner botanical flourishes */}
            <CornerFlourish className="pointer-events-none absolute top-2 left-2 h-10 w-10 sm:h-12 sm:w-12" />
            <CornerFlourish className="pointer-events-none absolute top-2 right-2 h-10 w-10 -scale-x-100 sm:h-12 sm:w-12" />
            <CornerFlourish className="pointer-events-none absolute bottom-2 left-2 h-10 w-10 -scale-y-100 sm:h-12 sm:w-12" />
            <CornerFlourish className="pointer-events-none absolute right-2 bottom-2 h-10 w-10 scale-[-1] sm:h-12 sm:w-12" />

            {/* Subtle top voucher banner */}
            <div className="relative z-10 flex items-center justify-between gap-3 border-b border-dashed border-[#E3D3E8] pb-3 text-[10px] font-medium tracking-[0.2em] text-[#7D618B] uppercase sm:text-[11px]">
              <span className="flex items-center gap-1.5">
                <Scissors className="h-3.5 w-3.5 text-[#B47A92]" aria-hidden="true" />
                <span>Admit Two · Keepsake Voucher</span>
              </span>
              <span className="font-mono tracking-[0.14em] text-[#9A80A7]">
                NO. 008
              </span>
            </div>

            {/* Centerpiece Coupon Message */}
            <div className="relative z-10 my-auto flex flex-col items-center py-5 text-center sm:py-6">
              <p className="font-editorial text-lg italic text-[#7D618B] sm:text-xl">
                Good for One
              </p>

              <h2 className="mt-1 font-floral text-[44px] leading-[1.06] font-normal text-[#482B54] sm:text-[58px] lg:text-[66px]">
                Page Eight Together
              </h2>

              <div className="my-2.5 flex items-center gap-2.5" aria-hidden="true">
                <span className="h-px w-10 bg-[#DFC79A] sm:w-16" />
                <Sparkles className="h-3.5 w-3.5 text-[#D08FA7]" />
                <span className="h-px w-10 bg-[#DFC79A] sm:w-16" />
              </div>

              <p className="max-w-lg font-editorial text-lg leading-snug text-[#46374E] sm:text-[21px]">
                Redeem this coupon anytime to dream up, design, and build the
                eighth scrapbook page together —{' '}
                <span className="italic font-medium text-[#6B437C]">
                  you and your big brother
                </span>
                .
              </p>

              {/* Action button / redeemed state */}
              <div className="relative mt-6 flex flex-col items-center">
                {!couponState.redeemed ? (
                  <motion.button
                    type="button"
                    onClick={handleRedeem}
                    whileHover={prefersReducedMotion ? undefined : { scale: 1.03 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                    className="group inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#DFC79A] bg-[#4B3159] px-7 py-2.5 text-sm font-semibold tracking-wide text-white shadow-[0_8px_22px_-8px_rgba(75,49,89,0.6)] transition-colors hover:bg-[#3A2446] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86]"
                  >
                    <Scissors
                      className="h-4 w-4 text-[#F3CFDE] transition-transform duration-200 group-hover:-rotate-12"
                      aria-hidden="true"
                    />
                    <span>Redeem Coupon</span>
                  </motion.button>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#D9B4C7] bg-[#FDF1F6] px-5 py-2 text-sm font-semibold text-[#5E2F57]">
                      <Check className="h-4 w-4 text-[#B84D7B]" aria-hidden="true" />
                      <span>
                        Redeemed{formattedDate ? ` · ${formattedDate}` : ''}
                      </span>
                    </div>
                    <p className="font-editorial text-base italic text-[#6F547B]">
                      Whenever you&rsquo;re ready, tell your big brother it&rsquo;s time to make Page 8!
                    </p>
                  </div>
                )}

                {/* Celebration confetti burst on redeem */}
                <AnimatePresence>
                  {showBurst && !prefersReducedMotion && (
                    <div
                      key={burstKey}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-1/2 z-30"
                    >
                      {confettiPieces.map((piece) => (
                        <motion.span
                          key={piece.id}
                          initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 0.6 }}
                          animate={{
                            opacity: 0,
                            x: piece.x,
                            y: piece.y,
                            rotate: piece.rotate,
                            scale: 1,
                          }}
                          transition={{
                            duration: 0.95,
                            delay: piece.delay,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="absolute rounded-[2px]"
                          style={{
                            width: piece.w,
                            height: piece.h,
                            backgroundColor: piece.color,
                            marginLeft: -piece.w / 2,
                            marginTop: -piece.h / 2,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom voucher details row */}
            <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-dashed border-[#E3D3E8] pt-3 text-center sm:gap-4">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#8E749B] uppercase">
                  For
                </p>
                <p className="font-editorial text-base font-semibold text-[#3C2847] sm:text-lg">
                  Sana
                </p>
              </div>

              <div className="border-x border-[#EFE5F3] px-1">
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#8E749B] uppercase">
                  Co-Creator
                </p>
                <p className="font-editorial text-base font-semibold text-[#3C2847] sm:text-lg">
                  Big Brother
                </p>
              </div>

              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-[#8E749B] uppercase">
                  Expires
                </p>
                <p className="font-editorial text-base font-semibold italic text-[#3C2847] sm:text-lg">
                  Never
                </p>
              </div>
            </div>

            {/* Vintage inked REDEEMED stamp */}
            <AnimatePresence>
              {couponState.redeemed && (
                <motion.div
                  key="redeemed-stamp"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.9, rotate: -22 }
                  }
                  animate={{ opacity: 0.9, scale: 1, rotate: -12 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.15 }
                      : { type: 'spring', stiffness: 360, damping: 20 }
                  }
                  aria-hidden="true"
                  className="pointer-events-none absolute top-11 right-5 z-20 rounded-full border-[3px] border-[#B64873] px-4 py-1.5 text-center text-[#B64873] shadow-[0_0_0_2px_rgba(255,253,251,0.85)] sm:top-14 sm:right-9 sm:px-5 sm:py-2"
                >
                  <div className="rounded-full border border-[#B64873]/75 px-2.5 py-0.5 sm:px-3">
                    <span className="block font-mono text-xs font-extrabold tracking-[0.22em] sm:text-sm">
                      REDEEMED
                    </span>
                    {formattedDate && (
                      <span className="block font-mono text-[9px] font-semibold tracking-[0.1em] uppercase">
                        {formattedDate}
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiet reset link only after redeemed */}
            {couponState.redeemed && (
              <button
                type="button"
                onClick={handleReset}
                className="absolute right-3 bottom-1.5 z-20 inline-flex cursor-pointer items-center gap-1 text-[10px] font-medium text-[#9A80A7] transition-colors hover:text-[#4B3159] sm:right-4 sm:bottom-2"
                title="Reset coupon stamp"
                aria-label="Reset coupon stamp"
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
