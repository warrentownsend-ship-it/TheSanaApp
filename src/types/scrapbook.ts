import type { ComponentType } from 'react';
import type { MusicTrack } from '../types/music';

/**
 * Shared props passed to every custom scrapbook page component.
 * Each page can use these to trigger songs in the top-middle Winamp player
 * or read the active playlist from the connected music/ folder.
 */
export interface ScrapbookPageProps {
  pageNumber: number;
  totalPages: number;
  tracks: MusicTrack[];
  activeTrackId: string | null;
  isPlaying: boolean;
  onPlayTrack: (trackId: string) => void;
  onOpenPlayer: () => void;
}

export interface ScrapbookPageDefinition {
  id: string;
  label: string;
  Component: ComponentType<ScrapbookPageProps>;
}
