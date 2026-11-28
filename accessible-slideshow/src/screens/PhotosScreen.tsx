import { useEffect, useRef, useState } from 'react';
import { useAnnouncer } from '../a11y/Announcer';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { mergePhotos } from '../project/photos';
import { useProject } from '../project/ProjectProvider';

interface Props {
  onBack: () => void;
}

export function PhotosScreen({ onBack }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { announce } = useAnnouncer();
  const { project, setPhotos } = useProject();
  const photos = project?.photos ?? [];

  const inputRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const pendingFocusIndex = useRef<number | null>(null);
  const [status, setStatus] = useState('');

  // After a photo is removed, put focus somewhere predictable:
  // the Remove button of the photo that took its place, else the previous one,
  // else the "Choose photos" button when the list is empty.
  useEffect(() => {
    const index = pendingFocusIndex.current;
    if (index === null) return;
    pendingFocusIndex.current = null;
    if (photos.length === 0) {
      addButtonRef.current?.focus();
      return;
    }
    const target = Math.min(index, photos.length - 1);
    listRef.current?.querySelector<HTMLElement>(`[data-photo-index="${target}"] button`)?.focus();
  }, [photos]);

  const say = (message: string) => {
    setStatus(message);
    announce(message);
  };

  const handleFiles = (fileList: FileList | null) => {
    const files = fileList ? Array.from(fileList) : [];
    // Reset so choosing the same photos again still fires a change event.
    if (inputRef.current) inputRef.current.value = '';
    if (files.length === 0) return; // picker closed without choosing

    const result = mergePhotos(photos, files);
    setPhotos(result.photos);

    const parts: string[] = [];
    if (result.added > 0) parts.push(fmt.added(result.added, result.photos.length));
    if (result.notPhotos > 0) parts.push(fmt.skippedNotPhotos(result.notPhotos));
    if (result.duplicates > 0) parts.push(fmt.skippedDuplicates(result.duplicates));
    say(parts.join(' '));
  };

  const removePhoto = (index: number) => {
    const photo = photos[index];
    pendingFocusIndex.current = index;
    setPhotos(photos.filter((_, i) => i !== index));
    say(fmt.removed(photo.name, photos.length - 1));
  };

  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('photosTitle')}
      </h1>
      <p>{t('photosIntro')}</p>

      {/* Native file input, opened by a real button: the most reliable pattern with TalkBack and VoiceOver. */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        data-testid="photo-input"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        ref={addButtonRef}
        type="button"
        className="button button-primary"
        onClick={() => inputRef.current?.click()}
      >
        {photos.length === 0 ? t('choosePhotos') : t('addMorePhotos')}
      </button>

      {status && <p className="status">{status}</p>}

      <section aria-labelledby="photos-list-title">
        <h2 id="photos-list-title">{fmt.photosHeading(photos.length)}</h2>
        {photos.length === 0 ? (
          <p>{t('noPhotosYet')}</p>
        ) : (
          // role="list" keeps list semantics in Safari/VoiceOver even though bullets are hidden by CSS.
          <ol ref={listRef} className="photo-list" role="list">
            {photos.map((photo, i) => (
              <li key={photo.id} className="photo-item" data-photo-index={i}>
                <div className="photo-text">
                  <span className="photo-position">{fmt.position(i + 1, photos.length)}</span>
                  <bdi className="photo-name">{photo.name}</bdi>
                </div>
                <button
                  type="button"
                  className="button button-secondary button-compact"
                  aria-label={fmt.removeLabel(i + 1, photo.name)}
                  onClick={() => removePhoto(i)}
                >
                  {t('remove')}
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {photos.length > 0 && <p className="hint">{t('notSavedYet')}</p>}

      <button type="button" className="button button-secondary back" onClick={onBack}>
        {t('backHome')}
      </button>
    </>
  );
}
