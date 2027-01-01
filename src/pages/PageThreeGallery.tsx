import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ScrapbookPageProps } from '../types/scrapbook';

const GALLERY_PHOTOS: readonly string[] = [
  '/assets/aistudio/scan1674_80e2baf1.jpg',
  '/assets/aistudio/scan1673_f7b17a1a.jpg',
  '/assets/aistudio/scan1670_5f729571.jpg',
  '/assets/aistudio/scan1666_92ee7c4d.jpg',
  '/assets/aistudio/scan1656_710b3248.jpg',
  '/assets/aistudio/scan1653_5d2fc4ab.jpg',
  '/assets/aistudio/scan1644_591a50c3.jpg',
  '/assets/aistudio/scan1668_95a7a44a.jpg',
  '/assets/aistudio/scan1627_f2bab2f3.jpg',
  '/assets/aistudio/scan1619_33ea2768.jpg',
  '/assets/aistudio/scan1618_a38c3104.jpg',
  '/assets/aistudio/scan1663_2ea5d1b9.jpg',
  '/assets/aistudio/scan1617_f9b2875a.jpg',
  '/assets/aistudio/scan1611_75a8af42.jpg',
  '/assets/aistudio/scan1591_65b35693.jpg',
  '/assets/aistudio/scan1585_fa86ca17.jpg',
  '/assets/aistudio/scan1579_e88197b8.jpg',
  '/assets/aistudio/scan1568_0b34166f.jpg',
  '/assets/aistudio/scan1567_94072888.jpg',
  '/assets/aistudio/scan1565_ef01aa0a.jpg',
  '/assets/aistudio/scan1562_6da4762e.jpg',
  '/assets/aistudio/scan1557_b93ef61b.jpg',
  '/assets/aistudio/scan1556_b3f95d78.jpg',
  '/assets/aistudio/scan1552_b955e5e5.jpg',
  '/assets/aistudio/scan1548_9949552f.jpg',
  '/assets/aistudio/scan1547_208370cf.jpg',
  '/assets/aistudio/scan1535_86dbeeb2.jpg',
  '/assets/aistudio/scan1532_35fb04ae.jpg',
  '/assets/aistudio/scan1528_176c6acc.jpg',
  '/assets/aistudio/scan1526_00db3c87.jpg',
  '/assets/aistudio/scan1520_ab44680f.jpg',
  '/assets/aistudio/scan1518_8504a121.jpg',
  '/assets/aistudio/scan1515_bda481b3.jpg',
  '/assets/aistudio/scan1498_9d780d4f.jpg',
  '/assets/aistudio/scan1494_9184f6e6.jpg',
  '/assets/aistudio/scan1488_0495f3f9.jpg',
  '/assets/aistudio/scan1454_6e648feb.jpg',
  '/assets/aistudio/scan1453_8e3877aa.jpg',
  '/assets/aistudio/scan1452_de1cc643.jpg',
  '/assets/aistudio/scan1451_0a00b6f8.jpg',
  '/assets/aistudio/scan1436_6c9475f9.jpg',
  '/assets/aistudio/scan1435_0cf5c589.jpg',
  '/assets/aistudio/scan1433_67949792.jpg',
  '/assets/aistudio/scan1429_238e84eb.jpg',
  '/assets/aistudio/scan1428_02b1c9e3.jpg',
  '/assets/aistudio/scan1421_9c96d0da.jpg',
  '/assets/aistudio/scan1407_41c802a8.jpg',
  '/assets/aistudio/scan1393_d089bfc4.jpg',
  '/assets/aistudio/scan1378_14a2eeeb.jpg',
  '/assets/aistudio/scan1365_49297f74.jpg',
  '/assets/aistudio/scan1332_f875ec47.jpg',
  '/assets/aistudio/scan0042_d91f84b2.jpg',
  '/assets/aistudio/scan0032_4379cd0f.jpg',
  '/assets/aistudio/scan0030_48efa25e.jpg',
  '/assets/aistudio/scan0006_2899e415.jpg',
  '/assets/aistudio/scan0004_078b7b69.jpg',
  '/assets/aistudio/October_137_9ca1607b.JPG',
  '/assets/aistudio/October_086_fbeed409.PNG',
  '/assets/aistudio/October_017_8bf79f94.JPG',
  '/assets/aistudio/October_015_40f990d5.JPG',
  '/assets/aistudio/May_114_760eff2b.JPG',
  '/assets/aistudio/Lastyear_041_e950d266.PNG',
  '/assets/aistudio/Lastyear_009_31eca0c9.PNG',
  '/assets/aistudio/Lastyear_008_293c1bb2.JPG',
  '/assets/aistudio/Lastyear_006_9c1576a6.JPG',
  '/assets/aistudio/Lastyear_005_b2c2d1d3.JPG',
  '/assets/aistudio/January_239_f7c6c13e.JPG',
  '/assets/aistudio/January_185_49e1aa9b.JPG',
  '/assets/aistudio/January_087_456ee073.PNG',
  '/assets/aistudio/January_046_942e1dca.PNG',
  '/assets/aistudio/iphone_163_9da136ea.JPG',
  '/assets/aistudio/iphone_012_d4f8ce9f.JPG',
  '/assets/aistudio/IMG_00000185_a395c79c.jpg',
  '/assets/aistudio/Dad_241_c2fa3de0.jpg',
  '/assets/aistudio/Dad_226_9905d73f.jpg',
  '/assets/aistudio/Dad_209_7ec019da.jpg',
  '/assets/aistudio/Dad_138_e23c13d4.jpg',
  '/assets/aistudio/October_011_c4dbdc48.JPG',
  '/assets/aistudio/October_004_7f4796ab.JPG',
  '/assets/aistudio/May_124_0e073b7a.JPG',
  '/assets/aistudio/May_118_b8e45bdd.JPG',
  '/assets/aistudio/January_252_2c56cfae.JPG',
  '/assets/aistudio/January_151_1e2caafa.JPG',
  '/assets/aistudio/iphone_276_c6363453.JPG',
  '/assets/aistudio/ipho_061_8e36b6a6.JPG',
  '/assets/aistudio/ipad_018_38b3cb89.JPG',
  '/assets/aistudio/IMG_5340_73fd1ee7.JPG',
  '/assets/aistudio/DSC02973_48aad9c9.jpg',
  '/assets/aistudio/camp_flight_baptism_133_382d040d.jpg',
  '/assets/aistudio/camp_flight_baptism_042_9b2605c9.jpg',
  '/assets/aistudio/camp_flight_baptism_034_eedbb87d.jpg',
  '/assets/aistudio/May_101_72cf4f6b.JPG',
  '/assets/aistudio/May_099_c467ef73.JPG',
  '/assets/aistudio/January_143_8555a949.JPG',
  '/assets/aistudio/IMG_5358_ea77c848.JPG',
];

export function PageThreeGallery(_props: ScrapbookPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = selectedIndex !== null;
  const totalPhotos = GALLERY_PHOTOS.length;

  const openPhoto = useCallback((index: number, triggerEl: HTMLButtonElement | null) => {
    lastTriggerRef.current = triggerEl;
    setSelectedIndex(index);
  }, []);

  const closePhoto = useCallback(() => {
    setSelectedIndex(null);
    const trigger = lastTriggerRef.current;
    if (trigger) {
      window.requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }, []);

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + totalPhotos) % totalPhotos));
  }, [totalPhotos]);

  const showNext = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % totalPhotos));
  }, [totalPhotos]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    }, 20);

    // Capture phase prevents ScrapbookFrame's window arrow listener from flipping pages behind the lightbox
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closePhoto();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        showNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen, closePhoto, showPrev, showNext]);

  const selectedSrc = selectedIndex !== null ? GALLERY_PHOTOS[selectedIndex] : null;

  return (
    <div className="min-h-full w-full bg-[#FAF6EE]">
      {/* Sticky quiet album header inside the scrollable page */}
      <header className="sticky top-0 z-10 border-b border-[#E3DCCF] bg-[#FAF6EE]/95 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-semibold tracking-tight text-[#221F1A] sm:text-xl">
            Sana&apos;s Photo Gallery
          </h2>
          <span className="shrink-0 font-mono text-[11px] text-[#7B7263] tabular-nums sm:text-xs">
            {totalPhotos} photos
          </span>
        </div>
        <p className="mt-0.5 text-xs text-[#6E6557]">
          Tap any photo to open it full screen
        </p>
      </header>

      {/* Scrollable photo grid */}
      <div className="p-3 sm:p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 lg:grid-cols-5">
          {GALLERY_PHOTOS.map((src, index) => {
            const photoNumber = index + 1;
            return (
              <button
                key={src}
                type="button"
                onClick={(e) => openPhoto(index, e.currentTarget)}
                aria-label={`Open photo ${photoNumber} of ${totalPhotos} full screen`}
                className="group relative block w-full cursor-pointer rounded-[5px] border border-[#DDD3C1] bg-white p-1.5 pb-2.5 text-left shadow-[0_2px_6px_rgba(34,31,26,0.08)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#C2B59D] hover:shadow-[0_8px_18px_-6px_rgba(34,31,26,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4F41] active:scale-[0.98]"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-[#EFE9DC]">
                  <img
                    src={src}
                    alt={`Family photo ${photoNumber}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen lightbox rendered outside ScrapbookFrame's overflow/perspective container */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && selectedSrc !== null && selectedIndex !== null && (
              <motion.div
                key="photo-gallery-lightbox"
                role="dialog"
                aria-modal="true"
                aria-label={`Photo ${selectedIndex + 1} of ${totalPhotos} full screen`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: prefersReducedMotion ? 0.1 : 0.2 }}
                onClick={closePhoto}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0C0B09]/95 p-4 backdrop-blur-sm sm:p-8"
              >
                {/* Quiet counter top-left */}
                <div className="pointer-events-none fixed top-5 left-5 z-[102] rounded-full bg-black/55 px-3 py-1 font-mono text-xs text-white/90 tabular-nums sm:top-6 sm:left-6">
                  {selectedIndex + 1} / {totalPhotos}
                </div>

                {/* High-contrast close button top-right */}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closePhoto();
                  }}
                  aria-label="Close fullscreen photo"
                  title="Close (Esc)"
                  className="fixed top-4 right-4 z-[102] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/65 text-white shadow-lg backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 sm:top-6 sm:right-6 sm:h-12 sm:w-12"
                >
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>

                {/* Previous photo button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showPrev();
                  }}
                  aria-label="Previous photo"
                  className="fixed left-3 top-1/2 z-[102] flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 sm:left-6 sm:h-12 sm:w-12"
                >
                  <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                </button>

                {/* Fullscreen photo */}
                <motion.img
                  key={selectedSrc}
                  src={selectedSrc}
                  alt={`Family photo ${selectedIndex + 1}`}
                  initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: prefersReducedMotion ? 0.1 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  draggable={false}
                  className="max-h-[88vh] max-w-[90vw] select-none rounded-[4px] object-contain shadow-[0_24px_64px_rgba(0,0,0,0.65)] sm:max-h-[90vh] sm:max-w-[84vw]"
                />

                {/* Next photo button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    showNext();
                  }}
                  aria-label="Next photo"
                  className="fixed right-3 top-1/2 z-[102] flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 sm:right-6 sm:h-12 sm:w-12"
                >
                  <ChevronRight className="h-6 w-6" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
