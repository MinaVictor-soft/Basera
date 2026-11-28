import { useEffect, useRef, useState } from 'react';
import { useAnnouncer } from '../a11y/Announcer';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { mergeAudioTracks, moveAudioTrack } from '../project/audio';
import type { AudioTrack } from '../project/audio';
import { useProject } from '../project/ProjectProvider';
import { useObjectUrl } from '../project/useObjectUrl';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

/** Where focus should land after the audio list re-renders. */
type PendingFocus = { index: number; action: 'remove' | 'up' | 'down' };

function AudioTrackPreview({
  track,
  label,
  onDuration,
}: {
  track: AudioTrack;
  label: string;
  onDuration: (id: string, seconds: number) => void;
}) {
  const url = useObjectUrl(track.file);
  if (!url) return null;
  return (
    // Native <audio controls>: exposes accessible Play/Pause/seek to TalkBack and VoiceOver
    // without any custom widget, and its "loadedmetadata" event also gives us the length.
    <audio
      key={track.id}
      controls
      className="audio-preview"
      src={url}
      aria-label={label}
      data-testid="audio-preview"
      onLoadedMetadata={(e) => onDuration(track.id, e.currentTarget.duration)}
    />
  );
}

export function AudioScreen({ onBack, onContinue }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { announce } = useAnnouncer();
  const { project, setAudioTracks } = useProject();
  const tracks = project?.audioTracks ?? [];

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

    if (tracks.length === 0) {
      addButtonRef.current?.focus();
      return;
    }

    if (pending.action === 'remove') {
      const target = Math.min(pending.index, tracks.length - 1);
      listRef.current?.querySelector<HTMLElement>(`[data-audio-index="${target}"] [data-action="remove"]`)?.focus();
      return;
    }

    const item = listRef.current?.querySelector<HTMLElement>(`[data-audio-index="${pending.index}"]`);
    const same = item?.querySelector<HTMLButtonElement>(`[data-action="${pending.action}"]`);
    if (same && !same.disabled) {
      same.focus();
      return;
    }
    const otherAction = pending.action === 'up' ? 'down' : 'up';
    item?.querySelector<HTMLButtonElement>(`[data-action="${otherAction}"]`)?.focus();
  }, [tracks]);

  const say = (message: string) => {
    setStatus(message);
    announce(message);
  };

  const handleFiles = (fileList: FileList | null) => {
    const files = fileList ? Array.from(fileList) : [];
    if (inputRef.current) inputRef.current.value = ''; // allow re-picking the same files later
    if (files.length === 0) return;

    const result = mergeAudioTracks(tracks, files);
    setAudioTracks(result.tracks);

    const parts: string[] = [];
    if (result.added > 0) parts.push(fmt.audioFilesAdded(result.added, result.tracks.length));
    if (result.notAudio > 0) parts.push(fmt.skippedNotAudio(result.notAudio));
    if (result.duplicates > 0) parts.push(fmt.skippedDuplicateAudio(result.duplicates));
    say(parts.join(' '));
  };

  const removeTrack = (index: number) => {
    const track = tracks[index];
    pendingFocus.current = { index, action: 'remove' };
    setAudioTracks(tracks.filter((_, i) => i !== index));
    say(fmt.audioTrackRemoved(track.name, tracks.length - 1));
  };

  const moveUp = (index: number) => {
    if (index <= 0) return;
    const track = tracks[index];
    setAudioTracks(moveAudioTrack(tracks, index, 'up'));
    pendingFocus.current = { index: index - 1, action: 'up' };
    say(fmt.moved(track.name, index, tracks.length));
  };

  const moveDown = (index: number) => {
    if (index >= tracks.length - 1) return;
    const track = tracks[index];
    setAudioTracks(moveAudioTrack(tracks, index, 'down'));
    pendingFocus.current = { index: index + 1, action: 'down' };
    say(fmt.moved(track.name, index + 2, tracks.length));
  };

  const updateDuration = (id: string, seconds: number) => {
    // Functional update: if two tracks finish decoding around the same moment, each call must
    // build on the other's result rather than a stale `tracks` snapshot (see ProjectProvider).
    setAudioTracks((prev) => prev.map((t) => (t.id === id ? { ...t, durationSec: seconds } : t)));
  };

  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('audioTitle')}
      </h1>
      <p>{t('audioIntro')}</p>

      {/* Native file input, opened by a real button: the most reliable pattern with TalkBack and VoiceOver. */}
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        multiple
        hidden
        data-testid="audio-input"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <button
        ref={addButtonRef}
        type="button"
        className="button button-primary"
        onClick={() => inputRef.current?.click()}
      >
        {tracks.length === 0 ? t('chooseAudio') : t('addMoreAudio')}
      </button>

      {status && <p className="status">{status}</p>}

      <section aria-labelledby="audio-list-title">
        <h2 id="audio-list-title">{fmt.audioListHeading(tracks.length)}</h2>
        {tracks.length === 0 ? (
          <p>{t('noAudioYet')}</p>
        ) : (
          <ol ref={listRef} className="photo-list" role="list">
            {tracks.map((track, i) => (
              <li key={track.id} className="photo-item audio-item" data-audio-index={i}>
                <div className="photo-text">
                  <span className="photo-position">{fmt.audioPosition(i + 1, tracks.length)}</span>
                  <bdi className="photo-name">{track.name}</bdi>
                </div>
                <AudioTrackPreview track={track} label={fmt.audioPreviewLabel(track.name)} onDuration={updateDuration} />
                <div className="photo-actions">
                  <button
                    type="button"
                    data-action="up"
                    className="button button-secondary button-compact"
                    aria-label={fmt.audioMoveUpLabel(i + 1, track.name)}
                    disabled={i === 0}
                    onClick={() => moveUp(i)}
                  >
                    {t('moveUp')}
                  </button>
                  <button
                    type="button"
                    data-action="down"
                    className="button button-secondary button-compact"
                    aria-label={fmt.audioMoveDownLabel(i + 1, track.name)}
                    disabled={i === tracks.length - 1}
                    onClick={() => moveDown(i)}
                  >
                    {t('moveDown')}
                  </button>
                  <button
                    type="button"
                    data-action="remove"
                    className="button button-secondary button-compact"
                    aria-label={fmt.audioRemoveLabel(i + 1, track.name)}
                    onClick={() => removeTrack(i)}
                  >
                    {t('remove')}
                  </button>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <button type="button" className="button button-primary continue-action" onClick={onContinue}>
        {t('continueToDurations')}
      </button>
      <button type="button" className="button button-secondary back" onClick={onBack}>
        {t('backToPhotos')}
      </button>
    </>
  );
}
