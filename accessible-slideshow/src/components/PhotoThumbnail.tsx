import { useObjectUrl } from '../project/useObjectUrl';
import type { Photo } from '../project/photos';

interface Props {
  photo: Photo;
}

/**
 * A small visual preview of the chosen photo. Decorative (empty alt, aria-hidden):
 * the position and file name are already read from the visible text next to it,
 * so the image must not be announced a second time by screen readers.
 */
export function PhotoThumbnail({ photo }: Props) {
  const url = useObjectUrl(photo.file);
  if (!url) return null;
  return <img className="photo-thumb" src={url} alt="" aria-hidden="true" />;
}
