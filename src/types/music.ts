export interface MusicTrack {
  id: string;
  filename: string;
  artist?: string | null;
  songTitle?: string;
  title: string;
  format: string;
  durationSec?: number | null;
  bitrateKbps?: number | null;
  sampleRateKhz?: number | null;
  sizeBytes: number;
  modifiedAt: string;
  url: string;
  storagePath?: string;
  ownerUid?: string;
}

export interface MusicFolderResponse {
  folder: string;
  totalTracks: number;
  totalBytes: number;
  tracks: MusicTrack[];
}

export type RepeatMode = 'off' | 'all' | 'one';

export const EQ_FREQUENCIES = [60, 250, 1000, 4000, 12000] as const;
export const EQ_LABELS = ['60', '250', '1K', '4K', '12K'] as const;

export const EQ_PRESETS: Record<string, readonly [number, number, number, number, number]> = {
  Flat: [0, 0, 0, 0, 0],
  Warm: [3, 2, 0, -1, -2],
  Bass: [6, 4, 0, -1, 0],
  Vocal: [-2, 1, 4, 3, 1],
  Acoustic: [2, 1, 0, 2, 3],
};

/**
 * Formats a track using the exact playlist indicator format:
 * "{playlistNumber}. {Artist} - {Song Name}"
 * Falls back to "{playlistNumber}. {title}" if no artist metadata exists.
 */
export function formatPlaylistTrackLabel(index: number, track: MusicTrack): string {
  const num = index >= 0 ? index + 1 : 1;
  const artist = track.artist?.trim();
  const songName = track.songTitle?.trim() || track.title.trim();
  if (artist) {
    return `${num}. ${artist} - ${songName}`;
  }
  return `${num}. ${songName}`;
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
