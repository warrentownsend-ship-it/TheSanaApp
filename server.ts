import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { parseFile } from 'music-metadata';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MUSIC_DIR = path.resolve(__dirname, 'music');
const ALLOWED_AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg', '.m4a', '.flac']);
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per audio file
const MAX_FILES_PER_UPLOAD = 50;

function ensureMusicDir() {
  if (!fs.existsSync(MUSIC_DIR)) {
    fs.mkdirSync(MUSIC_DIR, { recursive: true });
  }
}

function sanitizeAudioFilename(originalName: string): string {
  const base = path.basename(originalName).normalize('NFC');
  const ext = path.extname(base).toLowerCase();
  const stem = path.basename(base, path.extname(base));
  const cleanStem = stem
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  const finalStem = cleanStem || `track-${Date.now()}`;
  return `${finalStem}${ext}`;
}

function formatFallbackTitle(filename: string): string {
  const stem = path.basename(filename, path.extname(filename));
  const stripped = stem
    .replace(/^\d{1,3}\s*[-._)]\s*/, '')
    .replace(/_/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return stripped || stem || filename;
}

interface CachedTrackMetadata {
  cacheKey: string;
  artist: string | null;
  songTitle: string;
  title: string;
  durationSec: number | null;
  bitrateKbps: number | null;
  sampleRateKhz: number | null;
}

const metadataCache = new Map<string, CachedTrackMetadata>();

async function readTrackMetadata(filename: string, fullPath: string, stat: fs.Stats): Promise<CachedTrackMetadata> {
  const cacheKey = `${stat.size}:${stat.mtimeMs}`;
  const cached = metadataCache.get(filename);
  if (cached && cached.cacheKey === cacheKey) {
    return cached;
  }

  let artist: string | null = null;
  let songTitle = formatFallbackTitle(filename);
  let durationSec: number | null = null;
  let bitrateKbps: number | null = null;
  let sampleRateKhz: number | null = null;

  try {
    const parsed = await parseFile(fullPath, { skipCovers: true });
    const rawArtist = parsed.common.artist?.trim() || parsed.common.albumArtist?.trim() || '';
    const rawTitle = parsed.common.title?.trim() || '';

    if (rawArtist) artist = rawArtist;
    if (rawTitle) songTitle = rawTitle;

    if (typeof parsed.format.duration === 'number' && Number.isFinite(parsed.format.duration)) {
      durationSec = parsed.format.duration;
    }
    if (typeof parsed.format.bitrate === 'number' && Number.isFinite(parsed.format.bitrate)) {
      bitrateKbps = Math.round(parsed.format.bitrate / 1000);
    }
    if (typeof parsed.format.sampleRate === 'number' && Number.isFinite(parsed.format.sampleRate)) {
      sampleRateKhz = Math.round((parsed.format.sampleRate / 1000) * 10) / 10;
    }
  } catch (err) {
    console.warn(`Could not read metadata for ${filename}:`, err);
  }

  const entry: CachedTrackMetadata = {
    cacheKey,
    artist,
    songTitle,
    title: artist ? `${artist} - ${songTitle}` : songTitle,
    durationSec,
    bitrateKbps,
    sampleRateKhz,
  };
  metadataCache.set(filename, entry);
  return entry;
}

function resolveSafeAudioPath(rawFilename: string): string | null {
  if (!rawFilename || rawFilename.includes('\0')) return null;
  const decoded = (() => {
    try {
      return decodeURIComponent(rawFilename);
    } catch {
      return rawFilename;
    }
  })();
  const safeName = path.basename(decoded);
  if (safeName !== decoded || safeName === '.' || safeName === '..') {
    return null;
  }
  const ext = path.extname(safeName).toLowerCase();
  if (!ALLOWED_AUDIO_EXTENSIONS.has(ext)) {
    return null;
  }
  const resolved = path.resolve(MUSIC_DIR, safeName);
  if (!resolved.startsWith(MUSIC_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

async function listMusicTracks() {
  ensureMusicDir();
  const entries = fs.readdirSync(MUSIC_DIR, { withFileTypes: true });
  const audioFilenames = entries
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name)
    .filter((name) => ALLOWED_AUDIO_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }),
    );

  // Drop stale cache entries for removed files
  const activeSet = new Set(audioFilenames);
  for (const key of metadataCache.keys()) {
    if (!activeSet.has(key)) metadataCache.delete(key);
  }

  const tracks = await Promise.all(
    audioFilenames.map(async (filename) => {
      const fullPath = path.join(MUSIC_DIR, filename);
      const stat = fs.statSync(fullPath);
      const ext = path.extname(filename).toLowerCase().slice(1).toUpperCase();
      const meta = await readTrackMetadata(filename, fullPath, stat);
      return {
        id: filename,
        filename,
        artist: meta.artist,
        songTitle: meta.songTitle,
        title: meta.title,
        format: ext,
        durationSec: meta.durationSec,
        bitrateKbps: meta.bitrateKbps,
        sampleRateKhz: meta.sampleRateKhz,
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString(),
        url: `/music/${encodeURIComponent(filename)}`,
      };
    }),
  );

  return tracks;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureMusicDir();
    cb(null, MUSIC_DIR);
  },
  filename: (_req, file, cb) => {
    const safeName = sanitizeAudioFilename(file.originalname);
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: MAX_FILES_PER_UPLOAD,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_AUDIO_EXTENSIONS.has(ext)) {
      cb(new Error(`Unsupported audio file type: ${ext || 'unknown'}. Allowed: .mp3, .wav, .ogg, .m4a, .flac`));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  ensureMusicDir();
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json());

  app.get('/api/cloud-info', (req: Request, res: Response) => {
    const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${port}`;
    const protocol = req.get('x-forwarded-proto') || req.protocol || 'http';
    const requestOrigin = `${protocol}://${host}`;
    const configuredUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL
      : requestOrigin;

    res.json({
      appUrl: configuredUrl,
      requestOrigin,
      host,
      protocol,
      serverTime: new Date().toISOString(),
      nodeVersion: process.version,
    });
  });

  app.get('/api/ping', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      serverTime: new Date().toISOString(),
      timestamp: Date.now(),
    });
  });

  // Music folder API
  app.get('/api/music', async (_req: Request, res: Response) => {
    try {
      const tracks = await listMusicTracks();
      res.json({
        folder: 'music/',
        totalTracks: tracks.length,
        totalBytes: tracks.reduce((sum, track) => sum + track.sizeBytes, 0),
        tracks,
      });
    } catch (err) {
      console.error('Failed to read music directory:', err);
      res.status(500).json({ error: 'Unable to read the music folder.' });
    }
  });

  app.post('/api/music/upload', (req: Request, res: Response) => {
    upload.array('files', MAX_FILES_PER_UPLOAD)(req, res, async (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.';
        res.status(400).json({ error: message });
        return;
      }

      const uploadedFiles = Array.isArray(req.files) ? req.files : [];
      if (uploadedFiles.length === 0) {
        res.status(400).json({ error: 'No audio files were received.' });
        return;
      }

      try {
        const tracks = await listMusicTracks();
        res.status(201).json({
          uploadedCount: uploadedFiles.length,
          uploadedFilenames: uploadedFiles.map((file) => file.filename),
          folder: 'music/',
          totalTracks: tracks.length,
          totalBytes: tracks.reduce((sum, track) => sum + track.sizeBytes, 0),
          tracks,
        });
      } catch (listErr) {
        console.error('Failed to refresh music directory after upload:', listErr);
        res.status(500).json({ error: 'Files uploaded, but failed to refresh playlist.' });
      }
    });
  });

  // Chunked upload for reliable cloud uploads even on large MP3/WAV/FLAC files
  const activeUploadIds = new Set<string>();
  app.post(
    '/api/music/upload-chunk',
    express.raw({ type: 'application/octet-stream', limit: '8mb' }),
    async (req: Request, res: Response) => {
      try {
        ensureMusicDir();
        const rawName = String(req.headers['x-file-name'] || '');
        const uploadId = String(req.headers['x-upload-id'] || '').replace(/[^a-zA-Z0-9_-]/g, '');
        const chunkIndex = Number(req.headers['x-chunk-index']);
        const totalChunks = Number(req.headers['x-total-chunks']);

        if (!rawName || !uploadId || !Number.isInteger(chunkIndex) || !Number.isInteger(totalChunks) || totalChunks < 1 || chunkIndex < 0 || chunkIndex >= totalChunks) {
          res.status(400).json({ error: 'Invalid upload chunk metadata.' });
          return;
        }

        const decodedName = (() => {
          try {
            return decodeURIComponent(rawName);
          } catch {
            return rawName;
          }
        })();
        const safeName = sanitizeAudioFilename(decodedName);
        const ext = path.extname(safeName).toLowerCase();
        if (!ALLOWED_AUDIO_EXTENSIONS.has(ext)) {
          res.status(400).json({
            error: `Unsupported audio file type: ${ext || 'unknown'}. Allowed: .mp3, .wav, .ogg, .m4a, .flac`,
          });
          return;
        }

        const chunkBuffer = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
        if (chunkBuffer.length === 0) {
          res.status(400).json({ error: 'Received an empty upload chunk.' });
          return;
        }

        const partPath = path.resolve(MUSIC_DIR, `.upload-${uploadId}.part`);
        if (!partPath.startsWith(MUSIC_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid upload target.' });
          return;
        }

        if (chunkIndex === 0) {
          activeUploadIds.add(uploadId);
          fs.writeFileSync(partPath, chunkBuffer);
        } else {
          if (!activeUploadIds.has(uploadId) || !fs.existsSync(partPath)) {
            res.status(400).json({ error: 'Upload session expired. Please try uploading again.' });
            return;
          }
          const currentSize = fs.statSync(partPath).size;
          if (currentSize + chunkBuffer.length > MAX_FILE_SIZE_BYTES) {
            fs.unlinkSync(partPath);
            activeUploadIds.delete(uploadId);
            res.status(413).json({ error: 'Audio file exceeds the 50 MB per-file limit.' });
            return;
          }
          fs.appendFileSync(partPath, chunkBuffer);
        }

        if (chunkIndex === totalChunks - 1) {
          const finalPath = path.resolve(MUSIC_DIR, safeName);
          if (!finalPath.startsWith(MUSIC_DIR + path.sep)) {
            fs.unlinkSync(partPath);
            activeUploadIds.delete(uploadId);
            res.status(400).json({ error: 'Invalid destination filename.' });
            return;
          }
          fs.renameSync(partPath, finalPath);
          activeUploadIds.delete(uploadId);
          const tracks = await listMusicTracks();
          res.status(201).json({
            complete: true,
            uploadedFilename: safeName,
            folder: 'music/',
            totalTracks: tracks.length,
            totalBytes: tracks.reduce((sum, track) => sum + track.sizeBytes, 0),
            tracks,
          });
          return;
        }

        res.status(200).json({ complete: false, chunkIndex, totalChunks });
      } catch (err) {
        console.error('Chunk upload error:', err);
        res.status(500).json({ error: 'Failed to save audio chunk.' });
      }
    },
  );

  app.delete('/api/music/:filename', async (req: Request, res: Response) => {
    const rawFilename = String(req.params.filename || '');
    const safePath = resolveSafeAudioPath(rawFilename);
    if (!safePath) {
      res.status(400).json({ error: 'Invalid audio filename.' });
      return;
    }

    if (!fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Audio file not found in music folder.' });
      return;
    }

    try {
      fs.unlinkSync(safePath);
      const tracks = await listMusicTracks();
      res.json({
        removed: path.basename(safePath),
        folder: 'music/',
        totalTracks: tracks.length,
        totalBytes: tracks.reduce((sum, track) => sum + track.sizeBytes, 0),
        tracks,
      });
    } catch (err) {
      console.error('Failed to delete audio file:', err);
      res.status(500).json({ error: 'Unable to remove audio file.' });
    }
  });

  app.get('/music/:filename', (req: Request, res: Response) => {
    const rawFilename = String(req.params.filename || '');
    const safePath = resolveSafeAudioPath(rawFilename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).send('Audio file not found');
      return;
    }
    res.sendFile(safePath);
  });

  // JSON error guard for unexpected API errors
  app.use('/api', (err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('API error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('/{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`The Sana App server listening on http://0.0.0.0:${port}`);
    console.log(`Music folder connected at: ${MUSIC_DIR}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
