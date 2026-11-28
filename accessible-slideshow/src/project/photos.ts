export interface Photo {
  id: string;
  file: File;
  name: string;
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
 * Order is the order chosen; existing photos never move.
 */
export function mergePhotos(existing: Photo[], files: File[]): MergeResult {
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
    photos.push({ id: nextId(), file, name: file.name });
  }

  return { photos, added: photos.length - existing.length, notPhotos, duplicates };
}
