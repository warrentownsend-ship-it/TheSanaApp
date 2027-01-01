import { parseBlob } from 'music-metadata';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from '../config/firebase';
import type { MusicTrack } from '../types/music';

export const TRACKS_COLLECTION = 'tracks';
export const STORAGE_MUSIC_PREFIX = 'music';

const MAX_AUDIO_FILE_BYTES = 50 * 1024 * 1024; // 50 MB limit matching storage.rules

export function sanitizeAudioFilename(originalName: string): string {
  const normalized = originalName.normalize('NFC');
  const dotIdx = normalized.lastIndexOf('.');
  const ext = dotIdx >= 0 ? normalized.slice(dotIdx).toLowerCase() : '.mp3';
  const rawStem = dotIdx >= 0 ? normalized.slice(0, dotIdx) : normalized;
  const cleanStem = rawStem
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 110);
  return `${cleanStem || `track-${Date.now()}`}${ext}`;
}

export function buildTrackDocId(filename: string): string {
  const stem = filename
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 96);
  // Add short deterministic hash suffix so distinct punctuation filenames never collide
  let hash = 0;
  for (let i = 0; i < filename.length; i += 1) {
    hash = (hash * 31 + filename.charCodeAt(i)) >>> 0;
  }
  const suffix = hash.toString(36).slice(0, 6);
  return `${stem || 'track'}-${suffix}`;
}

function formatFallbackTitle(filename: string): string {
  const dotIdx = filename.lastIndexOf('.');
  const stem = dotIdx >= 0 ? filename.slice(0, dotIdx) : filename;
  const stripped = stem
    .replace(/^\d{1,3}\s*[-._)]\s*/, '')
    .replace(/_/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return stripped || stem || filename;
}

function guessAudioContentType(filename: string, fallbackType: string): string {
  if (fallbackType && fallbackType.startsWith('audio/')) return fallbackType;
  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  switch (ext) {
    case '.mp3':
      return 'audio/mpeg';
    case '.wav':
      return 'audio/wav';
    case '.ogg':
      return 'audio/ogg';
    case '.m4a':
      return 'audio/mp4';
    case '.flac':
      return 'audio/flac';
    default:
      return 'audio/mpeg';
  }
}

export interface ParsedAudioMeta {
  artist: string | null;
  songTitle: string;
  title: string;
  durationSec: number | null;
  bitrateKbps: number | null;
  sampleRateKhz: number | null;
}

export async function parseAudioFileMetadata(
  file: File,
  safeFilename: string,
): Promise<ParsedAudioMeta> {
  let artist: string | null = null;
  let songTitle = formatFallbackTitle(safeFilename);
  let durationSec: number | null = null;
  let bitrateKbps: number | null = null;
  let sampleRateKhz: number | null = null;

  try {
    const parsed = await parseBlob(file, { skipCovers: true });
    const rawArtist =
      parsed.common.artist?.trim() || parsed.common.albumArtist?.trim() || '';
    const rawTitle = parsed.common.title?.trim() || '';

    if (rawArtist) artist = rawArtist.slice(0, 160);
    if (rawTitle) songTitle = rawTitle.slice(0, 200);

    if (
      typeof parsed.format.duration === 'number' &&
      Number.isFinite(parsed.format.duration)
    ) {
      durationSec = Math.round(parsed.format.duration * 100) / 100;
    }
    if (
      typeof parsed.format.bitrate === 'number' &&
      Number.isFinite(parsed.format.bitrate)
    ) {
      bitrateKbps = Math.round(parsed.format.bitrate / 1000);
    }
    if (
      typeof parsed.format.sampleRate === 'number' &&
      Number.isFinite(parsed.format.sampleRate)
    ) {
      sampleRateKhz = Math.round((parsed.format.sampleRate / 1000) * 10) / 10;
    }
  } catch (err) {
    console.warn(`Could not parse embedded tags for ${safeFilename}:`, err);
  }

  return {
    artist,
    songTitle,
    title: (artist ? `${artist} - ${songTitle}` : songTitle).slice(0, 360),
    durationSec,
    bitrateKbps,
    sampleRateKhz,
  };
}

export async function fetchCloudTracks(): Promise<MusicTrack[]> {
  try {
    const q = query(collection(db, TRACKS_COLLECTION), limit(200));
    const snapshot = await getDocs(q);

    const tracks: MusicTrack[] = snapshot.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const filename = typeof data.filename === 'string' ? data.filename : docSnap.id;
      const artist = typeof data.artist === 'string' && data.artist.trim() ? data.artist : null;
      const songTitle =
        typeof data.songTitle === 'string' && data.songTitle.trim()
          ? data.songTitle
          : formatFallbackTitle(filename);
      const title =
        typeof data.title === 'string' && data.title.trim()
          ? data.title
          : artist
            ? `${artist} - ${songTitle}`
            : songTitle;

      const updatedAtRaw = data.updatedAt as { toDate?: () => Date } | string | undefined;
      const modifiedAt =
        updatedAtRaw && typeof updatedAtRaw === 'object' && typeof updatedAtRaw.toDate === 'function'
          ? updatedAtRaw.toDate().toISOString()
          : typeof updatedAtRaw === 'string'
            ? updatedAtRaw
            : new Date().toISOString();

      return {
        id: docSnap.id,
        filename,
        artist,
        songTitle,
        title,
        format: typeof data.format === 'string' ? data.format : 'MP3',
        durationSec:
          typeof data.durationSec === 'number' && Number.isFinite(data.durationSec)
            ? data.durationSec
            : null,
        bitrateKbps:
          typeof data.bitrateKbps === 'number' && Number.isFinite(data.bitrateKbps)
            ? data.bitrateKbps
            : null,
        sampleRateKhz:
          typeof data.sampleRateKhz === 'number' && Number.isFinite(data.sampleRateKhz)
            ? data.sampleRateKhz
            : null,
        sizeBytes: typeof data.sizeBytes === 'number' ? data.sizeBytes : 0,
        modifiedAt,
        url: typeof data.url === 'string' ? data.url : '',
        storagePath:
          typeof data.storagePath === 'string' ? data.storagePath : undefined,
        ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
      };
    });

    return tracks
      .filter((t) => Boolean(t.url))
      .sort((a, b) =>
        a.filename.localeCompare(b.filename, undefined, {
          numeric: true,
          sensitivity: 'base',
        }),
      );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, TRACKS_COLLECTION);
  }
}

export async function uploadTrackToCloud(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<MusicTrack> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google first to upload songs.');
  }

  if (file.size > MAX_AUDIO_FILE_BYTES) {
    throw new Error(`"${file.name}" exceeds the 50 MB per-file upload limit.`);
  }

  const safeFilename = sanitizeAudioFilename(file.name);
  const docId = buildTrackDocId(safeFilename);
  const storagePath = `${STORAGE_MUSIC_PREFIX}/${safeFilename}`;
  const ext = safeFilename.slice(safeFilename.lastIndexOf('.') + 1).toUpperCase();
  const contentType = guessAudioContentType(safeFilename, file.type);

  // Parse ID3/audio tags directly in the browser before upload
  const meta = await parseAudioFileMetadata(file, safeFilename);

  // Upload binary audio file directly to Firebase Storage with live progress
  const storageRef = ref(storage, storagePath);
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType,
    cacheControl: 'public, max-age=31536000',
  });

  const downloadUrl = await new Promise<string>((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.round(
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
          );
          onProgress?.(pct);
        }
      },
      (err) => reject(err),
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(err);
        }
      },
    );
  });

  // Save track metadata document into Cloud Firestore
  const payload = {
    filename: safeFilename,
    storagePath,
    url: downloadUrl,
    artist: meta.artist ?? '',
    songTitle: meta.songTitle,
    title: meta.title,
    format: ext.slice(0, 10),
    durationSec: meta.durationSec ?? 0,
    bitrateKbps: meta.bitrateKbps ?? 0,
    sampleRateKhz: meta.sampleRateKhz ?? 0,
    sizeBytes: file.size,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, TRACKS_COLLECTION, docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${TRACKS_COLLECTION}/${docId}`);
  }

  return {
    id: docId,
    filename: safeFilename,
    storagePath,
    url: downloadUrl,
    artist: meta.artist,
    songTitle: meta.songTitle,
    title: meta.title,
    format: ext.slice(0, 10),
    durationSec: meta.durationSec,
    bitrateKbps: meta.bitrateKbps,
    sampleRateKhz: meta.sampleRateKhz,
    sizeBytes: file.size,
    modifiedAt: new Date().toISOString(),
    ownerUid: user.uid,
  };
}

export async function deleteTrackFromCloud(track: MusicTrack): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in with Google first to remove songs.');
  }

  if (track.storagePath) {
    const storageRef = ref(storage, track.storagePath);
    try {
      await deleteObject(storageRef);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      // Ignore if file was already removed from Storage so metadata stays clean
      if (code !== 'storage/object-not-found') {
        throw err;
      }
    }
  }

  try {
    await deleteDoc(doc(db, TRACKS_COLLECTION, track.id));
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.DELETE,
      `${TRACKS_COLLECTION}/${track.id}`,
    );
  }
}

export function formatFirebaseStorageError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (code === 'storage/unauthorized' || rawMessage.includes('Missing or insufficient permissions')) {
    return 'Permission denied by Firebase rules. Sign in with the owner Google account and verify your Storage/Firestore rules are published.';
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/no-default-bucket') {
    return 'Firebase Storage bucket was not found. Enable Storage in the Firebase Console under Databases and Storage.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in popup was closed before completing.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google sign-in popup. Click the "Sign In" button directly, allow popups for this site, or open the app in a new tab.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Enable Google sign-in under Firebase Console → Authentication → Sign-in method.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Add this cloud domain under Firebase Console → Authentication → Settings → Authorized domains.';
  }

  return rawMessage || 'Unexpected Firebase error.';
}
