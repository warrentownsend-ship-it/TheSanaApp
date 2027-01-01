import { useCallback, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  FolderOpen,
  Image as ImageIcon,
  Music2,
  Sparkles,
} from 'lucide-react';
import { ScrapbookFrame } from './components/ScrapbookFrame';
import { WinampPlayer } from './components/WinampPlayer';
import { formatBytes, formatPlaylistTrackLabel } from './types/music';
import type { MusicTrack } from './types/music';
import carnationStreamerTopLeft from './assets/images/carnation_streamer_tl_1798746805544.jpg';
import carnationStreamerBottomRight from './assets/images/carnation_streamer_br_1798746806883.jpg';

async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

const DETAILS_BTN_HIDDEN_KEY = 'sana_details_button_hidden_v2';

function loadDetailsBtnHidden(): boolean {
  try {
    return window.localStorage.getItem(DETAILS_BTN_HIDDEN_KEY) !== 'false';
  } catch {
    return true;
  }
}

export default function App() {
  const prefersReducedMotion = useReducedMotion();
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [activeTrack, setActiveTrack] = useState<MusicTrack | null>(null);
  const [activeTrackIndex, setActiveTrackIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [uploadRequestCount, setUploadRequestCount] = useState(0);
  const [playTrackRequest, setPlayTrackRequest] = useState<{
    trackId: string;
    requestId: number;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsBtnHidden, setDetailsBtnHidden] = useState<boolean>(() =>
    typeof window !== 'undefined' ? loadDetailsBtnHidden() : true,
  );

  const toggleDetailsBtnHidden = useCallback(() => {
    setDetailsBtnHidden((prev) => {
      const next = !prev;
      if (next) {
        setDetailsOpen(false);
      }
      try {
        window.localStorage.setItem(DETAILS_BTN_HIDDEN_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const cloudAddress =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyLink = async () => {
    const ok = await copyTextSafely(cloudAddress);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleActiveTrackChange = useCallback(
    (track: MusicTrack | null, playing: boolean, index: number) => {
      setActiveTrack(track);
      setIsPlaying(playing);
      setActiveTrackIndex(index);
    },
    [],
  );

  const handlePlayTrackFromPage = useCallback((trackId: string) => {
    setPlayTrackRequest({ trackId, requestId: Date.now() });
  }, []);

  const totalLibraryBytes = tracks.reduce((sum, t) => sum + t.sizeBytes, 0);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FFFFFF] text-[#262028]">
      {/* Subtle botanical & silk-streamer corner accents on a mostly white canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(46% 38% at 0% 8%, rgba(160, 128, 184, 0.065) 0%, rgba(255, 255, 255, 0) 70%), radial-gradient(42% 36% at 100% 96%, rgba(218, 152, 174, 0.07) 0%, rgba(255, 255, 255, 0) 70%)',
          }}
        />
        <img
          src={carnationStreamerTopLeft}
          alt=""
          draggable={false}
          className="absolute top-14 left-0 w-[260px] max-w-[68vw] opacity-80 mix-blend-multiply sm:w-[370px] lg:w-[460px] xl:w-[530px]"
        />
        <img
          src={carnationStreamerBottomRight}
          alt=""
          draggable={false}
          className="absolute right-0 bottom-0 w-[250px] max-w-[65vw] opacity-80 mix-blend-multiply sm:w-[350px] lg:w-[440px] xl:w-[500px]"
        />
      </div>

      {/* Top Bar: Wordmark left · Small Winamp player dead-center · Copy link right */}
      <header className="sticky top-0 z-40 border-b border-[#E9E0EC] bg-white/88 backdrop-blur-md">
        <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 md:grid-cols-[1fr_minmax(380px,540px)_1fr] md:gap-6 md:py-3">
          {/* Left: Flowery Brand Wordmark */}
          <a
            href="#top"
            className="font-floral text-[28px] leading-none font-normal tracking-wide text-[#4A2E57] whitespace-nowrap shrink-0 transition-colors hover:text-[#664176] sm:text-[32px]"
          >
            The Sana App
          </a>

          {/* Right on mobile, Right column on desktop */}
          <div className="flex justify-end md:order-3">
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#DFD4E4] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3B2B42] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F7F1FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#2E6B3E]" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#665D4E]" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>

          {/* Top Middle: Winamp-Style Music Player (small bar default, expands big as overlay) */}
          <div className="relative col-span-2 flex justify-center md:order-2 md:col-span-1">
            <div className="w-full max-w-[540px]">
              {/* Reserved slot for compact bar height so expanded drawer floats smoothly without jumping the page */}
              <div className="relative h-[44px] w-full">
                <div className="absolute inset-x-0 top-0 z-50">
                  <WinampPlayer
                    expanded={playerExpanded}
                    onExpandedChange={setPlayerExpanded}
                    onTracksChange={setTracks}
                    onActiveTrackChange={handleActiveTrackChange}
                    externalUploadRequest={uploadRequestCount}
                    playTrackRequest={playTrackRequest}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Scrapbook Canvas */}
      <main id="top" className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-6 pt-8 pb-6 sm:pt-10">
        {/* Framed Scrapbook Pages Stage — directly below the music player */}
        <div className={detailsOpen ? 'border-b border-[#EAE0ED] pb-6' : 'pb-2'}>
          <ScrapbookFrame
            tracks={tracks}
            activeTrackId={activeTrack?.id ?? null}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrackFromPage}
            onOpenPlayer={() => setPlayerExpanded(true)}
          />
        </div>

        {/* Quiet compact controls below the frame */}
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {!detailsBtnHidden && (
            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              aria-controls="below-frame-details"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E1D6E6] bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#6B5476] shadow-xs backdrop-blur-xs transition-colors duration-150 hover:border-[#CBBAD4] hover:bg-[#F8F2FA] hover:text-[#422B4E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86]"
            >
              {detailsOpen ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{detailsOpen ? 'Hide Details' : 'Show Details'}</span>
            </button>
          )}

          {/* Faint button that hides (or restores) the Show/Hide Details button */}
          <button
            type="button"
            onClick={toggleDetailsBtnHidden}
            title={detailsBtnHidden ? 'Show details button' : 'Hide details button'}
            aria-label={detailsBtnHidden ? 'Show details button' : 'Hide details button'}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#8B7696] opacity-25 transition-all duration-150 hover:bg-[#F3ECF6] hover:opacity-75 focus-visible:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86]"
          >
            {detailsBtnHidden ? (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Everything below the frame tucked inside the collapsible drawer */}
        <AnimatePresence initial={false}>
          {detailsOpen && !detailsBtnHidden && (
            <motion.div
              id="below-frame-details"
              key="below-frame-details"
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
        {/* Rest of the App GUI */}
        <section className="border-b border-[#EAE0ED] py-12">
          <p className="text-xs font-medium tracking-wide text-[#7B6184]">
            Virtual Scrapbook
            <span className="mx-2 text-[#C9A8B8]" aria-hidden="true">·</span>
            <span>Cloud-Hosted Edition</span>
          </p>

          <h1 className="mt-3 max-w-2xl font-editorial text-4xl font-semibold leading-[1.08] tracking-[-0.01em] text-[#2B1F30] sm:text-[52px] [text-wrap:balance]">
            A quiet place for{' '}
            <span className="italic font-medium text-[#5A3969]">favorite memories</span>,
            pictures, and songs.
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#594E5D]">
            The soundtrack deck sits docked at the top center in a small footprint so the scrapbook always stays open and calm. Expand it whenever you want the full playlist, equalizer, or to upload MP3s to <code className="rounded bg-[#F3ECF6] px-1.5 py-0.5 font-mono text-[13px] text-[#4A2E57]">Firebase Storage</code>.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setPlayerExpanded((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#4B3159] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#3A2446] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86] cursor-pointer"
            >
              <Music2 className="h-4 w-4" aria-hidden="true" />
              <span>{playerExpanded ? 'Minimize Player' : 'Open Full Player'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlayerExpanded(true);
                setUploadRequestCount((n) => n + 1);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DCCFE2] bg-white/95 px-5 py-2.5 text-sm font-medium text-[#3B2B42] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#F7F1FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E4E86] cursor-pointer"
            >
              <FolderOpen className="h-4 w-4 text-[#745680]" aria-hidden="true" />
              <span>Load MP3 Files</span>
            </button>
          </div>
        </section>

        {/* Live Soundtrack Folder Summary */}
        <section className="grid grid-cols-1 gap-8 border-b border-[#EAE0ED] py-8 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium text-[#7B6184]">Connected Storage</p>
            <p className="mt-1 font-mono text-sm font-medium text-[#2B1F30]">
              Firebase · music/
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#7B6184]">Loaded Tracks</p>
            <p className="mt-1 font-mono text-sm font-medium text-[#2B1F30] tabular-nums">
              {tracks.length} {tracks.length === 1 ? 'file' : 'files'}
              {tracks.length > 0 && (
                <span className="text-[#7B6184]"> · {formatBytes(totalLibraryBytes)}</span>
              )}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#7B6184]">Now in Deck</p>
            <p className="mt-1 truncate text-sm font-medium text-[#2B1F30]">
              {activeTrack
                ? `${formatPlaylistTrackLabel(activeTrackIndex, activeTrack)} (${isPlaying ? 'Playing' : 'Ready'})`
                : 'No MP3 loaded yet'}
            </p>
          </div>
        </section>

        {/* Open Scrapbook Canvas Areas */}
        <section className="pt-10">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-[30px] font-semibold leading-tight tracking-[-0.01em] text-[#2B1F30]">
              Scrapbook Canvas
            </h2>
            <p className="text-sm text-[#7B6184]">
              Ready for the next pieces we add together
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="flex min-h-[190px] flex-col justify-between rounded-xl border border-[#E7DCE9] bg-white/88 p-6 shadow-[0_6px_24px_-16px_rgba(74,46,87,0.16)] backdrop-blur-[2px]">
              <div>
                <ImageIcon className="h-5 w-5 text-[#B47A92]" aria-hidden="true" />
                <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#2B1F30]">
                  Photographs
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C5060]">
                  Reserved space for Sana&rsquo;s photo spreads, captions, and favorite moments.
                </p>
              </div>
              <p className="mt-5 text-xs text-[#887190]">Up next</p>
            </div>

            <div className="flex min-h-[190px] flex-col justify-between rounded-xl border border-[#E7DCE9] bg-white/88 p-6 shadow-[0_6px_24px_-16px_rgba(74,46,87,0.16)] backdrop-blur-[2px]">
              <div>
                <BookOpen className="h-5 w-5 text-[#7F6290]" aria-hidden="true" />
                <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#2B1F30]">
                  Stories &amp; Notes
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C5060]">
                  Personal letters, dates, and chapter pages tailored to the memories you want to share.
                </p>
              </div>
              <p className="mt-5 text-xs text-[#887190]">Up next</p>
            </div>

            <div className="flex min-h-[190px] flex-col justify-between rounded-xl border border-[#E7DCE9] bg-white/88 p-6 shadow-[0_6px_24px_-16px_rgba(74,46,87,0.16)] backdrop-blur-[2px]">
              <div>
                <Sparkles className="h-5 w-5 text-[#B47A92]" aria-hidden="true" />
                <h3 className="mt-4 font-editorial text-2xl font-semibold text-[#2B1F30]">
                  Animations
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C5060]">
                  Gentle motion, page transitions, and atmospheric touches paired with the soundtrack.
                </p>
              </div>
              <p className="mt-5 text-xs text-[#887190]">Up next</p>
            </div>
          </div>
        </section>

              <footer className="mt-10 border-t border-[#E9E0EC] bg-[#FCF9FD]/85 py-5 backdrop-blur-[2px]">
                <div className="flex flex-col items-start justify-between gap-2 px-1 text-xs text-[#7B6184] sm:flex-row sm:items-center">
                  <p>
                    <span className="font-floral text-lg leading-none text-[#4A2E57] align-middle">
                      The Sana App
                    </span>
                    <span className="mx-2 text-[#C9A8B8]" aria-hidden="true">·</span>
                    <span>Personal Virtual Scrapbook</span>
                  </p>
                  <p className="font-mono">{cloudAddress}</p>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
