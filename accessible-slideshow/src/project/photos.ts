import { DEFAULT_DURATION_SEC } from './duration';

export interface Photo {
  id: string;
  file: File;
  name: string;
  /** How long this photo shows in the slideshow, in seconds. */
  durationSec: number;
}

export interface MergeResult {
  photos: Photo[];
  added: number;
  notPhotos: number;
  duplicates: number;
}

// Some Android pickers give an empty MIME type, so fall back to the extension.
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp)$/i;

export function isPhotoFile(file: File): boolean {
  return file.type.startsWith('image/') || (file.type === '' && IMAGE_EXT.test(file.name));
}

const keyOf = (f: File) => `${f.name}|${f.size}|${f.lastModified}`;

let counter = 0;
const nextId = () => `photo-${Date.now().toString(36)}-${counter++}`;

/**
 * Append newly chosen files to the list, skipping non-photos and files already in the list.
 * Order is the order chosen; existing photos never move. New photos get `defaultDurationSec`
 * (the user's current default, set on the Durations screen); existing photos keep their own.
 */
export function mergePhotos(existing: Photo[], files: File[], defaultDurationSec = DEFAULT_DURATION_SEC): MergeResult {
  const seen = new Set(existing.map((p) => keyOf(p.file)));
  const photos = [...existing];
  let notPhotos = 0;
  let duplicates = 0;

  for (const file of files) {
    if (!isPhotoFile(file)) {
      notPhotos++;
      continue;
    }
    const key = keyOf(file);
    if (seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    photos.push({ id: nextId(), file, name: file.name, durationSec: defaultDurationSec });
  }

  return { photos, added: photos.length - existing.length, notPhotos, duplicates };
}

/**
 * Swap a photo with its neighbour. Returns the same array reference when the
 * move is not possible (already at that end) so callers can treat it as a no-op.
 */
export function movePhoto(photos: Photo[], index: number, direction: 'up' | 'down'): Photo[] {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= photos.length || target < 0 || target >= photos.length) return photos;
  const next = [...photos];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}
