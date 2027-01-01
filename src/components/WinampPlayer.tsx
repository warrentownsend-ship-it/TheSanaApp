import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, CSSProperties, DragEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FolderOpen,
  ListMusic,
  LogIn,
  LogOut,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  auth,
  googleProvider,
  isOwnerEmail,
  testFirestoreConnection,
} from '../config/firebase';
import {
  deleteTrackFromCloud,
  fetchCloudTracks,
  formatFirebaseStorageError,
  uploadTrackToCloud,
} from '../services/musicLibrary';
import {
  EQ_FREQUENCIES,
  EQ_LABELS,
  EQ_PRESETS,
  formatBytes,
  formatPlaylistTrackLabel,
  formatTime,
} from '../types/music';
import type { MusicTrack, RepeatMode } from '../types/music';
import { SpectrumVisualizer } from './SpectrumVisualizer';

interface WinampPlayerProps {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  onTracksChange?: (tracks: MusicTrack[]) => void;
  onActiveTrackChange?: (
    track: MusicTrack | null,
    isPlaying: boolean,
    trackIndex: number,
  ) => void;
  externalUploadRequest?: number;
  playTrackRequest?: { trackId: string; requestId: number } | null;
}

interface LcdTrackLabelProps {
  text: string;
  isPlaying: boolean;
  className?: string;
}

function LcdTrackLabel({ text, isPlaying, className = '' }: LcdTrackLabelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLSpanElement | null>(null);
  const [overflowPx, setOverflowPx] = useState(0);

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const span = textRef.current;
      if (!container || !span) return;
      const diff = Math.ceil(span.scrollWidth - container.clientWidth);
      setOverflowPx(diff > 4 ? diff : 0);
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [text]);

  const shouldScroll = isPlaying && overflowPx > 0;

  return (
    <div ref={containerRef} className="min-w-0 flex-1 overflow-hidden">
      <span
        ref={textRef}
        style={
          shouldScroll
            ? ({ '--marquee-offset': `-${overflowPx + 8}px` } as CSSProperties)
            : undefined
        }
        className={`inline-block whitespace-nowrap font-mono leading-none ${className} ${
          shouldScroll ? 'winamp-marquee-active' : 'max-w-full truncate align-middle'
        }`}
      >
        {text}
      </span>
    </div>
  );
}

const PREFS_KEY = 'sana.winamp.prefs.v1';

interface SavedPrefs {
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  lastTrackId: string | null;
  eqBands: [number, number, number, number, number];
}

const DEFAULT_PREFS: SavedPrefs = {
  volume: 0.78,
  muted: false,
  shuffle: false,
  repeat: 'all',
  lastTrackId: null,
  eqBands: [0, 0, 0, 0, 0],
};

const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac']);

function loadPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    const eq =
      Array.isArray(parsed.eqBands) && parsed.eqBands.length === 5
        ? (parsed.eqBands.map((v) =>
            typeof v === 'number' ? Math.max(-12, Math.min(12, v)) : 0,
          ) as [number, number, number, number, number])
        : DEFAULT_PREFS.eqBands;
    return {
      volume:
        typeof parsed.volume === 'number'
          ? Math.max(0, Math.min(1, parsed.volume))
          : DEFAULT_PREFS.volume,
      muted: Boolean(parsed.muted),
      shuffle: Boolean(parsed.shuffle),
      repeat:
        parsed.repeat === 'off' || parsed.repeat === 'all' || parsed.repeat === 'one'
          ? parsed.repeat
          : DEFAULT_PREFS.repeat,
      lastTrackId: typeof parsed.lastTrackId === 'string' ? parsed.lastTrackId : null,
      eqBands: eq,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function WinampPlayer({
  expanded,
  onExpandedChange,
  onTracksChange,
  onActiveTrackChange,
  externalUploadRequest = 0,
  playTrackRequest = null,
}: WinampPlayerProps) {
  const initialPrefs = useMemo(() => loadPrefs(), []);

  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [totalBytes, setTotalBytes] = useState(0);
  const [folderLoading, setFolderLoading] = useState(true);
  const [folderError, setFolderError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(
    initialPrefs.lastTrackId,
  );
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(
    initialPrefs.lastTrackId,
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [trackDurations, setTrackDurations] = useState<Record<string, number>>({});

  const [volume, setVolume] = useState(initialPrefs.volume);
  const [muted, setMuted] = useState(initialPrefs.muted);
  const [shuffle, setShuffle] = useState(initialPrefs.shuffle);
  const [repeat, setRepeat] = useState<RepeatMode>(initialPrefs.repeat);

  const [showEq, setShowEq] = useState(false);
  const [eqBands, setEqBands] = useState<[number, number, number, number, number]>(
    initialPrefs.eqBands,
  );

  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const isOwner = isOwnerEmail(user?.email);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const lastExternalUploadRef = useRef(externalUploadRequest);
  const lastPlayRequestIdRef = useRef<number | null>(null);

  // Web Audio graph refs (created lazily on first user gesture)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const filterNodesRef = useRef<BiquadFilterNode[]>([]);
  const shouldAutoPlayRef = useRef(false);

  const noticeTimeoutRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string, durationMs = 3800) => {
    setStatusNotice(message);
    if (noticeTimeoutRef.current) {
      window.clearTimeout(noticeTimeoutRef.current);
    }
    noticeTimeoutRef.current = window.setTimeout(() => {
      setStatusNotice(null);
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimeoutRef.current) {
        window.clearTimeout(noticeTimeoutRef.current);
      }
    };
  }, []);

  // Configure webkitdirectory on the folder input cleanly
  const setFolderInputNode = useCallback((node: HTMLInputElement | null) => {
    folderInputRef.current = node;
    if (node) {
      node.setAttribute('webkitdirectory', '');
      node.setAttribute('directory', '');
    }
  }, []);

  // Persist user preferences
  useEffect(() => {
    try {
      const payload: SavedPrefs = {
        volume,
        muted,
        shuffle,
        repeat,
        lastTrackId: currentTrackId,
        eqBands,
      };
      localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [volume, muted, shuffle, repeat, currentTrackId, eqBands]);

  // Trigger file picker when parent scrapbook requests it
  useEffect(() => {
    if (externalUploadRequest !== lastExternalUploadRef.current) {
      lastExternalUploadRef.current = externalUploadRequest;
      if (!auth.currentUser || !isOwnerEmail(auth.currentUser.email)) {
        setFolderError('Click the "Sign In" button below to sign in with Google before uploading songs.');
        return;
      }
      fileInputRef.current?.click();
    }
  }, [externalUploadRequest]);

  // Subscribe to Firebase auth state & validate Firestore connectivity on startup
  useEffect(() => {
    void testFirestoreConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsubscribe;
  }, []);

  const handleSignIn = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setFolderError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!isOwnerEmail(cred.user.email)) {
        showNotice(`Signed in as ${cred.user.email || 'guest'} (read-only).`);
      } else {
        showNotice('Signed in — ready to manage songs in Firebase Storage.');
      }
      return cred.user;
    } catch (err) {
      setFolderError(formatFirebaseStorageError(err));
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [showNotice]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      showNotice('Signed out.');
    } catch (err) {
      setFolderError(formatFirebaseStorageError(err));
    }
  }, [showNotice]);

  const handleOpenUploadPicker = useCallback(
    (mode: 'files' | 'folder') => {
      if (!auth.currentUser || !isOwnerEmail(auth.currentUser.email)) {
        void handleSignIn();
        return;
      }
      if (mode === 'folder') {
        folderInputRef.current?.click();
      } else {
        fileInputRef.current?.click();
      }
    },
    [handleSignIn],
  );

  const ensureOwnerSignedIn = useCallback(async (): Promise<boolean> => {
    if (auth.currentUser && isOwnerEmail(auth.currentUser.email)) {
      return true;
    }
    if (auth.currentUser && !isOwnerEmail(auth.currentUser.email)) {
      setFolderError('Only the scrapbook owner Google account can add or remove songs.');
      return false;
    }
    setFolderError('Click the "Sign In" button first to sign in with Google, then add your songs.');
    return false;
  }, []);

  // Setup Web Audio pipeline lazily on first play gesture (same-origin URLs only so cross-origin Firebase streams are never muted)
  const ensureAudioGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.src) {
      try {
        const targetOrigin = new URL(audio.src, window.location.href).origin;
        if (targetOrigin !== window.location.origin) {
          return;
        }
      } catch {
        return;
      }
    }

    try {
      if (!audioCtxRef.current) {
        const AudioContextCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioContextCtor) return;
        audioCtxRef.current = new AudioContextCtor();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      if (!sourceNodeRef.current) {
        const source = ctx.createMediaElementSource(audio);
        const filters = EQ_FREQUENCIES.map((freq, idx) => {
          const filter = ctx.createBiquadFilter();
          if (idx === 0) {
            filter.type = 'lowshelf';
          } else if (idx === EQ_FREQUENCIES.length - 1) {
            filter.type = 'highshelf';
          } else {
            filter.type = 'peaking';
            filter.Q.value = 1.1;
          }
          filter.frequency.value = freq;
          filter.gain.value = eqBands[idx] ?? 0;
          return filter;
        });

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;

        let prev: AudioNode = source;
        for (const f of filters) {
          prev.connect(f);
          prev = f;
        }
        prev.connect(analyser);
        analyser.connect(ctx.destination);

        sourceNodeRef.current = source;
        filterNodesRef.current = filters;
        analyserRef.current = analyser;
      }
    } catch {
      // Keep direct HTML5 audio playback working if Web Audio setup fails
    }
  }, [eqBands]);

  // Keep EQ filter gains synced
  useEffect(() => {
    filterNodesRef.current.forEach((filter, idx) => {
      filter.gain.value = eqBands[idx] ?? 0;
    });
  }, [eqBands]);

  // Sync volume & mute to <audio>
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const currentIndex = useMemo(
    () => tracks.findIndex((t) => t.id === currentTrackId),
    [tracks, currentTrackId],
  );

  const currentTrack = currentIndex >= 0 ? tracks[currentIndex] : null;

  useEffect(() => {
    onTracksChange?.(tracks);
  }, [tracks, onTracksChange]);

  useEffect(() => {
    onActiveTrackChange?.(currentTrack, isPlaying, currentIndex);
  }, [currentTrack, isPlaying, currentIndex, onActiveTrackChange]);

  const fetchMusicFolder = useCallback(
    async (silent = false) => {
      if (!silent) setFolderLoading(true);
      setFolderError(null);
      try {
        const cloudTracks = await fetchCloudTracks();
        setTracks(cloudTracks);
        setTotalBytes(cloudTracks.reduce((sum, t) => sum + t.sizeBytes, 0));

        setCurrentTrackId((prev) => {
          if (prev && cloudTracks.some((t) => t.id === prev)) return prev;
          return cloudTracks[0]?.id ?? null;
        });
        setSelectedTrackId((prev) => {
          if (prev && cloudTracks.some((t) => t.id === prev)) return prev;
          return cloudTracks[0]?.id ?? null;
        });
      } catch (err) {
        setFolderError(formatFirebaseStorageError(err));
      } finally {
        setFolderLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void fetchMusicFolder();
  }, [fetchMusicFolder]);

  // Load audio source when currentTrack changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!currentTrack) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const nextSrc = new URL(currentTrack.url, window.location.origin).href;
    if (audio.src !== nextSrc) {
      audio.src = currentTrack.url;
      audio.load();
      setCurrentTime(0);
      setDuration(
        trackDurations[currentTrack.id] ?? currentTrack.durationSec ?? 0,
      );
    }

    if (shouldAutoPlayRef.current) {
      shouldAutoPlayRef.current = false;
      ensureAudioGraph();
      void audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [currentTrack, ensureAudioGraph, trackDurations]);

  const handlePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (tracks.length === 0) {
      showNotice('Upload MP3 files to Firebase Storage first.');
      onExpandedChange(true);
      return;
    }
    if (!currentTrackId) {
      shouldAutoPlayRef.current = true;
      setCurrentTrackId(tracks[0].id);
      setSelectedTrackId(tracks[0].id);
      return;
    }
    ensureAudioGraph();
    void audio.play().catch(() => {
      setIsPlaying(false);
      showNotice('Press Play again to start audio playback.');
    });
  }, [tracks, currentTrackId, ensureAudioGraph, onExpandedChange, showNotice]);

  const handlePause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const handleTogglePlayPause = useCallback(() => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  }, [isPlaying, handlePause, handlePlay]);

  const handleStop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setCurrentTime(0);
    setIsPlaying(false);
  }, []);

  const playTrackById = useCallback(
    (trackId: string) => {
      setSelectedTrackId(trackId);
      setPendingDeleteId(null);
      const audio = audioRef.current;
      if (trackId === currentTrackId && audio) {
        ensureAudioGraph();
        if (audio.ended || audio.currentTime >= (audio.duration || 0)) {
          audio.currentTime = 0;
        }
        void audio.play().catch(() => {
          setIsPlaying(false);
        });
        return;
      }
      shouldAutoPlayRef.current = true;
      setCurrentTrackId(trackId);
    },
    [currentTrackId, ensureAudioGraph],
  );

  // Allow scrapbook pages to trigger/toggle songs in the Winamp player
  useEffect(() => {
    if (!playTrackRequest) return;
    if (lastPlayRequestIdRef.current === playTrackRequest.requestId) return;
    lastPlayRequestIdRef.current = playTrackRequest.requestId;

    const targetExists = tracks.some((t) => t.id === playTrackRequest.trackId);
    if (!targetExists) {
      if (tracks.length === 0) {
        showNotice('Upload MP3 files to Firebase Storage first.');
        onExpandedChange(true);
      }
      return;
    }

    if (currentTrackId === playTrackRequest.trackId && isPlaying) {
      handlePause();
    } else {
      playTrackById(playTrackRequest.trackId);
    }
  }, [
    playTrackRequest,
    tracks,
    currentTrackId,
    isPlaying,
    handlePause,
    playTrackById,
    onExpandedChange,
    showNotice,
  ]);

  const selectNextTrack = useCallback(
    (autoFromEnd: boolean) => {
      if (tracks.length === 0) return;

      if (autoFromEnd && repeat === 'one' && currentTrackId) {
        const audio = audioRef.current;
        if (audio) {
          audio.currentTime = 0;
          ensureAudioGraph();
          void audio.play().catch(() => setIsPlaying(false));
        }
        return;
      }

      let nextIdx = 0;
      if (shuffle && tracks.length > 1) {
        let candidate = currentIndex;
        while (candidate === currentIndex) {
          candidate = Math.floor(Math.random() * tracks.length);
        }
        nextIdx = candidate;
      } else if (currentIndex >= tracks.length - 1) {
        if (autoFromEnd && repeat === 'off') {
          handleStop();
          return;
        }
        nextIdx = 0;
      } else {
        nextIdx = currentIndex + 1;
      }

      const nextTrack = tracks[nextIdx];
      if (!nextTrack) return;
      if (isPlaying || autoFromEnd) {
        playTrackById(nextTrack.id);
      } else {
        setCurrentTrackId(nextTrack.id);
        setSelectedTrackId(nextTrack.id);
      }
    },
    [
      tracks,
      repeat,
      shuffle,
      currentIndex,
      currentTrackId,
      isPlaying,
      ensureAudioGraph,
      handleStop,
      playTrackById,
    ],
  );

  const handlePrev = useCallback(() => {
    if (tracks.length === 0) return;
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    let prevIdx = 0;
    if (shuffle && tracks.length > 1) {
      let candidate = currentIndex;
      while (candidate === currentIndex) {
        candidate = Math.floor(Math.random() * tracks.length);
      }
      prevIdx = candidate;
    } else {
      prevIdx = currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;
    }

    const prevTrack = tracks[prevIdx];
    if (!prevTrack) return;
    if (isPlaying) {
      playTrackById(prevTrack.id);
    } else {
      setCurrentTrackId(prevTrack.id);
      setSelectedTrackId(prevTrack.id);
    }
  }, [tracks, shuffle, currentIndex, isPlaying, playTrackById]);

  const handleSeek = useCallback((value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(value)) return;
    audio.currentTime = value;
    setCurrentTime(value);
  }, []);

  const cycleRepeat = () => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  };

  const uploadAudioFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList).filter((file) => {
        const dotIdx = file.name.lastIndexOf('.');
        const ext = dotIdx >= 0 ? file.name.slice(dotIdx).toLowerCase() : '';
        return AUDIO_EXTENSIONS.has(ext);
      });

      if (files.length === 0) {
        showNotice('No MP3, WAV, OGG, M4A, or FLAC files found.');
        return;
      }

      const ready = await ensureOwnerSignedIn();
      if (!ready) return;

      setIsUploading(true);
      setFolderError(null);
      setUploadProgressText(null);
      try {
        const filesToUpload = files.slice(0, 50);
        let uploadedCount = 0;
        let firstUploaded: string | null = null;

        for (let fileIdx = 0; fileIdx < filesToUpload.length; fileIdx += 1) {
          const file = filesToUpload[fileIdx];
          setUploadProgressText(
            `Uploading ${fileIdx + 1}/${filesToUpload.length}: ${file.name} (0%)`,
          );

          const savedTrack = await uploadTrackToCloud(file, (pct) => {
            setUploadProgressText(
              `Uploading ${fileIdx + 1}/${filesToUpload.length}: ${file.name} (${pct}%)`,
            );
          });

          uploadedCount += 1;
          if (!firstUploaded) {
            firstUploaded = savedTrack.id;
          }

          setTracks((prev) => {
            const withoutDup = prev.filter((t) => t.id !== savedTrack.id);
            const next = [...withoutDup, savedTrack].sort((a, b) =>
              a.filename.localeCompare(b.filename, undefined, {
                numeric: true,
                sensitivity: 'base',
              }),
            );
            setTotalBytes(next.reduce((sum, t) => sum + t.sizeBytes, 0));
            return next;
          });
        }

        if (!currentTrackId && firstUploaded) {
          setCurrentTrackId(firstUploaded);
          setSelectedTrackId(firstUploaded);
        } else if (firstUploaded && !selectedTrackId) {
          setSelectedTrackId(firstUploaded);
        }

        onExpandedChange(true);
        showNotice(
          `Saved ${uploadedCount} track${uploadedCount === 1 ? '' : 's'} to Firebase Storage.`,
        );
      } catch (err) {
        setFolderError(formatFirebaseStorageError(err));
      } finally {
        setIsUploading(false);
        setUploadProgressText(null);
      }
    },
    [
      currentTrackId,
      selectedTrackId,
      ensureOwnerSignedIn,
      onExpandedChange,
      showNotice,
    ],
  );

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await uploadAudioFiles(e.target.files);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await uploadAudioFiles(e.dataTransfer.files);
    }
  };

  const handleDeleteTrack = async (track: MusicTrack) => {
    const ready = await ensureOwnerSignedIn();
    if (!ready) return;

    try {
      await deleteTrackFromCloud(track);
      setTracks((prev) => {
        const next = prev.filter((t) => t.id !== track.id);
        setTotalBytes(next.reduce((sum, t) => sum + t.sizeBytes, 0));
        if (currentTrackId === track.id) {
          setCurrentTrackId(next[0]?.id ?? null);
        }
        if (selectedTrackId === track.id) {
          setSelectedTrackId(next[0]?.id ?? null);
        }
        return next;
      });
      setPendingDeleteId(null);
      showNotice(`Removed "${track.title}" from Firebase Storage.`);
    } catch (err) {
      setFolderError(formatFirebaseStorageError(err));
    }
  };

  const selectedTrack =
    tracks.find((t) => t.id === selectedTrackId) ?? currentTrack ?? null;

  const displayTitle = currentTrack
    ? formatPlaylistTrackLabel(currentIndex, currentTrack)
    : tracks.length === 0
      ? 'No tracks yet — open deck to upload MP3s'
      : 'Ready to play';

  const statusText = isPlaying ? 'PLAY' : currentTime > 0 ? 'PAUSED' : 'STOP';
  const progressMax = duration > 0 ? duration : 1;

  return (
    <div
      className="relative flex w-full flex-col items-center"
      aria-label="Sana Amp Music Player"
    >
      {/* Persistent hidden <audio> element so collapsing/expanding never interrupts music */}
      <audio
        ref={audioRef}
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d)) {
            setDuration(d);
            if (currentTrackId) {
              setTrackDurations((prev) => ({ ...prev, [currentTrackId]: d }));
            }
          }
        }}
        onEnded={() => selectNextTrack(true)}
        onError={() => {
          if (currentTrack) {
            setIsPlaying(false);
            setFolderError(`Could not decode "${currentTrack.filename}".`);
          }
        }}
      />

      {/* Hidden inputs for loading individual MP3s or a whole folder */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".mp3,.wav,.ogg,.m4a,.flac,audio/*"
        onChange={(e) => void handleFileInputChange(e)}
        className="hidden"
        aria-hidden="true"
      />
      <input
        ref={setFolderInputNode}
        type="file"
        multiple
        accept=".mp3,.wav,.ogg,.m4a,.flac,audio/*"
        onChange={(e) => void handleFileInputChange(e)}
        className="hidden"
        aria-hidden="true"
      />

      {/* COMPACT SMALL-FOOTPRINT WINDOWSHADE BAR (Always sits at top middle) */}
      <div className="winamp-chassis w-full max-w-[540px] rounded-[4px] p-1">
        <div className="flex h-[34px] items-center gap-1.5">
          {/* Tiny Drag/Grip Brand Mark */}
          <button
            type="button"
            onClick={() => onExpandedChange(!expanded)}
            title={expanded ? 'Collapse player' : 'Open big Winamp player'}
            aria-label={expanded ? 'Collapse music player' : 'Expand music player'}
            className="winamp-titlebar flex h-full shrink-0 items-center rounded-[2px] px-2 font-mono text-[10px] font-bold tracking-wider text-[#d9e4f5] whitespace-nowrap cursor-pointer hover:brightness-110"
          >
            SANA AMP
          </button>

          {/* Compact Phosphor LCD Readout */}
          <button
            type="button"
            onClick={() => onExpandedChange(!expanded)}
            title={displayTitle}
            className="winamp-lcd flex h-full min-w-0 flex-1 items-center justify-between gap-2 overflow-hidden rounded-[2px] px-2.5 text-left cursor-pointer"
          >
            <LcdTrackLabel
              text={displayTitle}
              isPlaying={isPlaying}
              className="text-[11px] font-medium text-[#58f26a]"
            />
            <span className="shrink-0 font-mono text-[11px] font-semibold leading-none text-[#84fa92] tabular-nums">
              {formatTime(currentTime)}
            </span>
          </button>

          {/* Classic Micro Transport Buttons */}
          <div className="flex shrink-0 items-center gap-[3px]">
            <button
              type="button"
              onClick={handlePrev}
              disabled={tracks.length === 0}
              aria-label="Previous track"
              title="Previous"
              className="winamp-btn flex h-[28px] w-[26px] items-center justify-center rounded-[2px] cursor-pointer"
            >
              <SkipBack className="h-3 w-3 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause' : 'Play'}
              className={`winamp-btn flex h-[28px] w-[30px] items-center justify-center rounded-[2px] cursor-pointer ${
                isPlaying ? 'winamp-btn-active' : ''
              }`}
            >
              {isPlaying ? (
                <Pause className="h-3 w-3 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={handleStop}
              disabled={tracks.length === 0}
              aria-label="Stop"
              title="Stop"
              className="winamp-btn flex h-[28px] w-[26px] items-center justify-center rounded-[2px] cursor-pointer"
            >
              <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => selectNextTrack(false)}
              disabled={tracks.length === 0}
              aria-label="Next track"
              title="Next"
              className="winamp-btn flex h-[28px] w-[26px] items-center justify-center rounded-[2px] cursor-pointer"
            >
              <SkipForward className="h-3 w-3 fill-current" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onExpandedChange(!expanded)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Minimize player to small bar' : 'Expand player and playlist'}
              title={expanded ? 'Minimize' : 'Open big player & playlist'}
              className={`winamp-btn ml-0.5 flex h-[28px] w-[28px] items-center justify-center rounded-[2px] cursor-pointer ${
                expanded ? 'winamp-btn-active' : ''
              }`}
            >
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDED BIG WINAMP DECK + EQUALIZER + PLAYLIST (drops right beneath the top bar) */}
      {expanded && (
        <div
          className="winamp-chassis mt-1.5 w-full max-w-[540px] rounded-[4px] p-2 text-[#dde3ef]"
          role="region"
          aria-label="Expanded Winamp Deck and Playlist"
        >
          {/* Main Deck Header Strip */}
          <div className="winamp-titlebar mb-2 flex h-[24px] items-center justify-between rounded-[2px] px-2.5">
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#e7edf8]">
              SANA AMP — PLAYLIST DECK
            </span>
            <button
              type="button"
              onClick={() => onExpandedChange(false)}
              className="rounded-[2px] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#cfd8ea] hover:bg-white/10 hover:text-white cursor-pointer"
              title="Close down to small footprint"
            >
              MINIMIZE
            </button>
          </div>

          {/* LCD Display Panel */}
          <div className="winamp-lcd rounded-[3px] p-3">
            <div className="flex items-start justify-between gap-3">
              {/* Digital Clock & Status */}
              <div className="flex shrink-0 flex-col gap-1.5">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-[26px] font-bold leading-none tracking-tight text-[#58f26a] tabular-nums">
                    {formatTime(currentTime)}
                  </span>
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[#f5c542]">
                    {statusText}
                  </span>
                </div>
                <SpectrumVisualizer
                  analyserRef={analyserRef}
                  isPlaying={isPlaying}
                  width={158}
                  height={34}
                  bars={20}
                />
              </div>

              {/* Right LCD Info Column */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                <div
                  title={displayTitle}
                  className="flex min-h-[28px] items-center overflow-hidden rounded-[2px] border border-[#1d2c20] bg-[#040705] px-2.5 py-1.5"
                >
                  <LcdTrackLabel
                    text={
                      currentTrack
                        ? formatPlaylistTrackLabel(currentIndex, currentTrack)
                        : 'No audio loaded — add MP3 files below'
                    }
                    isPlaying={isPlaying}
                    className="text-[12px] font-medium text-[#6ef57e]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[10px] text-[#9eb6a3] tabular-nums">
                  <span>
                    TRACK {tracks.length > 0 && currentIndex >= 0 ? currentIndex + 1 : 0}/{tracks.length}
                  </span>
                  <span>
                    {currentTrack?.bitrateKbps
                      ? `${currentTrack.bitrateKbps} kbps`
                      : currentTrack
                        ? currentTrack.format
                        : 'FIREBASE'}
                    {currentTrack?.sampleRateKhz ? ` · ${currentTrack.sampleRateKhz} kHz` : ''}
                  </span>
                  <span className={muted ? 'text-[#f29f67]' : 'text-[#58f26a]'}>
                    {muted ? 'MUTED' : `VOL ${Math.round(volume * 100)}%`}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#7ea185] tabular-nums">
                  <span>TOTAL {formatTime(duration)}</span>
                  <span className={shuffle ? 'text-[#f5c542]' : 'text-[#4c6151]'}>
                    SHF {shuffle ? 'ON' : 'OFF'}
                  </span>
                  <span className={repeat !== 'off' ? 'text-[#f5c542]' : 'text-[#4c6151]'}>
                    REP {repeat.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Seek Bar */}
          <div className="mt-2.5 flex items-center gap-2.5">
            <input
              type="range"
              min={0}
              max={progressMax}
              step={0.1}
              value={Math.min(currentTime, progressMax)}
              disabled={!currentTrack || duration <= 0}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Seek track position"
              className="winamp-range w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {/* Main Transport & Mode Buttons */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrev}
                disabled={tracks.length === 0}
                title="Previous Track"
                aria-label="Previous Track"
                className="winamp-btn flex h-[32px] w-[36px] items-center justify-center rounded-[2px] cursor-pointer"
              >
                <SkipBack className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handlePlay}
                title="Play"
                aria-label="Play"
                className={`winamp-btn flex h-[32px] w-[38px] items-center justify-center rounded-[2px] cursor-pointer ${
                  isPlaying ? 'winamp-btn-active' : ''
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handlePause}
                disabled={!isPlaying}
                title="Pause"
                aria-label="Pause"
                className="winamp-btn flex h-[32px] w-[36px] items-center justify-center rounded-[2px] cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleStop}
                disabled={tracks.length === 0}
                title="Stop"
                aria-label="Stop"
                className="winamp-btn flex h-[32px] w-[36px] items-center justify-center rounded-[2px] cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => selectNextTrack(false)}
                disabled={tracks.length === 0}
                title="Next Track"
                aria-label="Next Track"
                className="winamp-btn flex h-[32px] w-[36px] items-center justify-center rounded-[2px] cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleOpenUploadPicker('files')}
                disabled={isUploading}
                title="Eject / Load MP3 files"
                aria-label="Load MP3 files"
                className="winamp-btn ml-1 flex h-[32px] w-[36px] items-center justify-center rounded-[2px] cursor-pointer"
              >
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M8 2.5 2.5 9.5h11L8 2.5ZM2.5 11.5h11v2h-11v-2Z" />
                </svg>
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute' : 'Mute'}
                title={muted ? 'Unmute' : 'Mute'}
                className={`winamp-btn flex h-[28px] w-[28px] items-center justify-center rounded-[2px] cursor-pointer ${
                  muted ? 'text-[#f29f67]' : ''
                }`}
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setVolume(val);
                  if (val > 0 && muted) setMuted(false);
                }}
                aria-label="Volume"
                className="winamp-range winamp-volume w-[78px]"
              />
            </div>

            {/* Shuffle / Repeat / EQ */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShuffle((prev) => !prev)}
                aria-pressed={shuffle}
                title="Toggle Shuffle"
                className={`winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                  shuffle ? 'winamp-btn-active' : ''
                }`}
              >
                <Shuffle className="h-3 w-3" aria-hidden="true" />
                <span>SHF</span>
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                title={`Repeat: ${repeat}`}
                className={`winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                  repeat !== 'off' ? 'winamp-btn-active' : ''
                }`}
              >
                {repeat === 'one' ? (
                  <Repeat1 className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Repeat className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{repeat === 'one' ? 'REP1' : 'REP'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEq((prev) => !prev)}
                aria-pressed={showEq}
                title="Toggle Equalizer"
                className={`winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                  showEq ? 'winamp-btn-active' : ''
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>EQ</span>
              </button>
            </div>
          </div>

          {/* Toggleable Real 5-Band Equalizer */}
          {showEq && (
            <div className="mt-2.5 rounded-[3px] border border-[#14171d] bg-[#161920] p-2.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#aeb7c9]">
                  GRAPHIC EQUALIZER
                </span>
                <div className="flex flex-wrap items-center gap-1">
                  {Object.entries(EQ_PRESETS).map(([name, values]) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        setEqBands([values[0], values[1], values[2], values[3], values[4]])
                      }
                      className="winamp-btn rounded-[2px] px-2 py-0.5 font-mono text-[10px] whitespace-nowrap cursor-pointer"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-5 gap-3">
                {EQ_LABELS.map((label, idx) => (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#6df27b] tabular-nums">
                      {eqBands[idx] > 0 ? `+${eqBands[idx]}` : eqBands[idx]}
                    </span>
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={1}
                      value={eqBands[idx]}
                      aria-label={`${label} Hz equalizer gain`}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setEqBands((prev) => {
                          const next: [number, number, number, number, number] = [
                            ...prev,
                          ];
                          next[idx] = val;
                          return next;
                        });
                      }}
                      className="winamp-range w-full"
                    />
                    <span className="font-mono text-[10px] text-[#98a2b8]">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Playlist Editor Connected to Firebase Storage */}
          <div className="mt-3">
            <div className="winamp-titlebar flex h-[22px] items-center justify-between rounded-t-[2px] px-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-[#e7edf8]">
                <ListMusic className="h-3 w-3" aria-hidden="true" />
                <span>PLAYLIST — FIREBASE</span>
              </div>
              <span className="font-mono text-[10px] text-[#c7d3e8] tabular-nums">
                {tracks.length} {tracks.length === 1 ? 'FILE' : 'FILES'} · {formatBytes(totalBytes)}
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => void handleDrop(e)}
              className={`winamp-playlist max-h-[210px] min-h-[132px] overflow-y-auto p-1.5 transition-colors ${
                isDragOver ? 'ring-2 ring-inset ring-[#58f26a]' : ''
              }`}
            >
              {folderLoading ? (
                <div className="space-y-1.5 p-2">
                  {[0, 1, 2].map((idx) => (
                    <div
                      key={idx}
                      className="h-5 w-full animate-pulse rounded-[2px] bg-[#162118]"
                    />
                  ))}
                </div>
              ) : tracks.length === 0 ? (
                <div className="flex min-h-[118px] flex-col items-center justify-center gap-2 px-4 py-4 text-center">
                  <p className="font-mono text-[11px] font-semibold text-[#6df27b]">
                    {isDragOver
                      ? 'DROP MP3 FILES TO SAVE TO FIREBASE'
                      : 'FIREBASE PLAYLIST IS EMPTY'}
                  </p>
                  <p className="max-w-xs text-[11px] leading-relaxed text-[#94a898]">
                    Drop MP3 files right here, click <strong className="text-[#dce7de]">+ Files</strong>, or load an entire folder with <strong className="text-[#dce7de]">+ Folder</strong> to save permanently in the cloud.
                  </p>
                </div>
              ) : (
                <ul className="space-y-0.5" role="listbox" aria-label="Playlist tracks">
                  {tracks.map((track, idx) => {
                    const isCurrent = track.id === currentTrackId;
                    const isSelected = track.id === selectedTrackId;
                    const knownDuration = trackDurations[track.id] ?? track.durationSec ?? null;
                    const rowLabel = formatPlaylistTrackLabel(idx, track);

                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          title={rowLabel}
                          onClick={() => playTrackById(track.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-[2px] px-2 py-1.5 text-left font-mono text-[11px] transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#193320] text-[#ffffff] font-semibold'
                              : isSelected
                                ? 'bg-[#112416] text-[#83f890]'
                                : 'text-[#55d966] hover:bg-[#101f14] hover:text-[#98f9a3]'
                          }`}
                        >
                          <span className="min-w-0 flex-1 truncate">{rowLabel}</span>
                          <span className="shrink-0 text-[10px] text-[#8bc994] tabular-nums">
                            {knownDuration
                              ? formatTime(knownDuration)
                              : formatBytes(track.sizeBytes)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Inline Status / Error Feedback */}
            {(folderError || statusNotice || isUploading) && (
              <div
                className={`mt-1.5 flex items-start justify-between gap-2 rounded-[2px] px-2.5 py-1.5 font-mono text-[11px] ${
                  folderError
                    ? 'border border-[#6b2626] bg-[#2a1212] text-[#f59f9f]'
                    : 'border border-[#264b2c] bg-[#0f2213] text-[#7ef48e]'
                }`}
              >
                <span className="min-w-0 flex-1 break-words">
                  {folderError
                    ? folderError
                    : isUploading
                      ? uploadProgressText || 'Uploading audio files to Firebase Storage...'
                      : statusNotice}
                </span>
                {!isUploading && (
                  <button
                    type="button"
                    onClick={() => {
                      setFolderError(null);
                      setStatusNotice(null);
                    }}
                    aria-label="Dismiss message"
                    className="shrink-0 px-1 text-[10px] leading-none opacity-80 hover:opacity-100 cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>
            )}

            {/* Inline Delete Confirmation */}
            {pendingDeleteId && selectedTrack && selectedTrack.id === pendingDeleteId && (
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#6b4c26] bg-[#241b10] px-2.5 py-1.5 font-mono text-[11px] text-[#f5d08a]">
                <span className="min-w-0 truncate">
                  Remove &ldquo;{selectedTrack.filename}&rdquo; from Firebase Storage?
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleDeleteTrack(selectedTrack)}
                    className="rounded-[2px] bg-[#b43636] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#c83f3f] cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(null)}
                    className="winamp-btn rounded-[2px] px-2 py-0.5 text-[10px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Playlist Folder Action Toolbar */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleOpenUploadPicker('files')}
                  disabled={isUploading}
                  className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  <span>+ Files</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenUploadPicker('folder')}
                  disabled={isUploading}
                  className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  <FolderOpen className="h-3 w-3" aria-hidden="true" />
                  <span>+ Folder</span>
                </button>
                <button
                  type="button"
                  onClick={() => void fetchMusicFolder()}
                  disabled={folderLoading || isUploading}
                  title="Refresh songs from Firebase Storage"
                  className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${folderLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {user ? (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    title={`Signed in as ${user.email || 'user'}${isOwner ? ' (Owner)' : ' (Read-only)'}`}
                    className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <LogOut className="h-3 w-3" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleSignIn()}
                    disabled={authLoading}
                    title="Sign in with Google to upload or remove songs"
                    className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <LogIn className="h-3 w-3" aria-hidden="true" />
                    <span>{authLoading ? '...' : 'Sign In'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (selectedTrack) {
                      setPendingDeleteId(selectedTrack.id);
                    }
                  }}
                  disabled={!selectedTrack || isUploading}
                  title="Remove selected track from Firebase Storage"
                  className="winamp-btn flex h-[28px] items-center gap-1 rounded-[2px] px-2.5 font-mono text-[10px] font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
