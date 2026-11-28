import { useEffect, useRef, useState } from 'react';
import { useAnnouncer } from '../a11y/Announcer';
import { PhotoThumbnail } from '../components/PhotoThumbnail';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { DEFAULT_DURATION_SEC } from '../project/duration';
import { mergePhotos, movePhoto } from '../project/photos';
import { useProject } from '../project/ProjectProvider';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

/** Where focus should land after the photo list re-renders. */
type PendingFocus = { index: number; action: 'remove' | 'up' | 'down' };

export function PhotosScreen({ onBack, onContinue }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { announce } = useAnnouncer();
  const { project, setPhotos } = useProject();
  const photos = project?.photos ?? [];
  const defaultDurationSec = project?.defaultDurationSec ?? DEFAULT_DURATION_SEC;

  const inputRef = useRef<HTMLInputElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const pendingFocus = useRef<PendingFocus | null>(null);
  const [status, setStatus] = useState('');

  // After the list changes (remove or reorder), put focus somewhere predictable instead
  // of letting it fall back to <body>, which would silence the screen reader.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (pending === null) return;
    pendingFocus.current = null;

    if (photos.length === 0) {
      addButtonRef.current?.focus();
      return;
    }

    if (pending.action === 'remove') {
      const target = Math.min(pending.index, photos.length - 1);
      listRef.current?.querySelector<HTMLElement>(`[data-photo-index="${target}"] [data-action="remove"]`)?.focus();
      return;
    }

    // Reorder: keep focus on the moved item. Prefer the button that was pressed
    // (Move up / Move down) so repeated presses keep working; if the item has
    // reached that end of the list, that button is now disabled, so fall back
    // to the other move button on the same item.
    const item = listRef.current?.querySelector<HTMLElement>(`[data-photo-index="${pending.index}"]`);
    const same = item?.querySelector<HTMLButtonElement>(`[data-action="${pending.action}"]`);
    if (same && !same.disabled) {
      same.focus();
      return;
    }
    const otherAction = pending.action === 'up' ? 'down' : 'up';
    item?.querySelector<HTMLButtonElement>(`[data-action="${otherAction}"]`)?.focus();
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

    const result = mergePhotos(photos, files, defaultDurationSec);
    setPhotos(result.photos);

    const parts: string[] = [];
    if (result.added > 0) parts.push(fmt.added(result.added, result.photos.length));
    if (result.notPhotos > 0) parts.push(fmt.skippedNotPhotos(result.notPhotos));
    if (result.duplicates > 0) parts.push(fmt.skippedDuplicates(result.duplicates));
    say(parts.join(' '));
  };

  const removePhoto = (index: number) => {
    const photo = photos[index];
    pendingFocus.current = { index, action: 'remove' };
    setPhotos(photos.filter((_, i) => i !== index));
    say(fmt.removed(photo.name, photos.length - 1));
  };

  const moveUp = (index: number) => {
    if (index <= 0) return;
    const photo = photos[index];
    setPhotos(movePhoto(photos, index, 'up'));
    pendingFocus.current = { index: index - 1, action: 'up' };
    say(fmt.moved(photo.name, index, photos.length));
  };

  const moveDown = (index: number) => {
    if (index >= photos.length - 1) return;
    const photo = photos[index];
    setPhotos(movePhoto(photos, index, 'down'));
    pendingFocus.current = { index: index + 1, action: 'down' };
    say(fmt.moved(photo.name, index + 2, photos.length));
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
                <PhotoThumbnail photo={photo} />
                <div className="photo-text">
                  <span className="photo-position">{fmt.position(i + 1, photos.length)}</span>
                  <bdi className="photo-name">{photo.name}</bdi>
                </div>
                <div className="photo-actions">
                  <button
                    type="button"
                    data-action="up"
                    className="button button-secondary button-compact"
                    aria-label={fmt.moveUpLabel(i + 1, photo.name)}
                    disabled={i === 0}
                    onClick={() => moveUp(i)}
                  >
                    {t('moveUp')}
                  </button>
                  <button
                    type="button"
                    data-action="down"
                    className="button button-secondary button-compact"
                    aria-label={fmt.moveDownLabel(i + 1, photo.name)}
                    disabled={i === photos.length - 1}
                    onClick={() => moveDown(i)}
                  >
                    {t('moveDown')}
                  </button>
                  <button
                    type="button"
                    data-action="remove"
                    className="button button-secondary button-compact"
                    aria-label={fmt.removeLabel(i + 1, photo.name)}
                    onClick={() => removePhoto(i)}
                  >
                    {t('remove')}
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {photos.length > 0 && <p className="hint">{t('notSavedYet')}</p>}

      {photos.length > 0 && (
        <button type="button" className="button button-primary continue-action" onClick={onContinue}>
          {t('continueToAudio')}
        </button>
      )}
      <button type="button" className="button button-secondary back" onClick={onBack}>
        {t('backHome')}
      </button>
    </>
  );
}
