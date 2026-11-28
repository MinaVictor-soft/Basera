export interface AudioTrack {
  id: string;
  file: File;
  name: string;
  /** Unknown until the browser decodes the file's metadata (see AudioScreen). */
  durationSec: number | null;
}

export interface MergeAudioResult {
  tracks: AudioTrack[];
  added: number;
  notAudio: number;
  duplicates: number;
}

// Some Android pickers give an empty MIME type, so fall back to the extension.
const AUDIO_EXT = /\.(mp3|m4a|aac|wav|ogg|oga|flac|opus|weba)$/i;

export function isAudioFile(file: File): boolean {
  return file.type.startsWith('audio/') || (file.type === '' && AUDIO_EXT.test(file.name));
}

const keyOf = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;

let counter = 0;
const nextId = () => `audio-${Date.now().toString(36)}-${counter++}`;

export function createAudioTrack(file: File): AudioTrack {
  return { id: nextId(), file, name: file.name, durationSec: null };
}

/**
 * Append newly chosen files to the list, skipping non-audio files and files already in the
 * list. Order is the order chosen; existing tracks never move (mirrors `mergePhotos`).
 */
export function mergeAudioTracks(existing: AudioTrack[], files: File[]): MergeAudioResult {
  const seen = new Set(existing.map((t) => keyOf(t.file)));
  const tracks = [...existing];
  let notAudio = 0;
  let duplicates = 0;

  for (const file of files) {
    if (!isAudioFile(file)) {
      notAudio++;
      continue;
    }
    const key = keyOf(file);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    tracks.push(createAudioTrack(file));
  }

  return { tracks, added: tracks.length - existing.length, notAudio, duplicates };
}

/**
 * Swap an audio track with its neighbour. Returns the same array reference when the move
 * is not possible (already at that end) so callers can treat it as a no-op (mirrors `movePhoto`).
 */
export function moveAudioTrack(tracks: AudioTrack[], index: number, direction: 'up' | 'down'): AudioTrack[] {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= tracks.length || target < 0 || target >= tracks.length) return tracks;
  const next = [...tracks];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/**
 * Combined length of every chosen audio file, in seconds. Returns null while there are no
 * tracks, or while any track's duration has not been decoded yet (so the total would be wrong).
 */
export function totalKnownDurationSec(tracks: AudioTrack[]): number | null {
  if (tracks.length === 0) return null;
  let sum = 0;
  for (const t of tracks) {
    if (t.durationSec == null) return null;
    sum += t.durationSec;
  }
  return Math.round(sum * 100) / 100;
}

