import { useState } from 'react';
import { useAnnouncer } from '../a11y/Announcer';
import { PhotoThumbnail } from '../components/PhotoThumbnail';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { totalKnownDurationSec } from '../project/audio';
import {
  DEFAULT_DURATION_SEC,
  DURATION_STEP_SEC,
  MAX_DURATION_SEC,
  MAX_TARGET_TOTAL_SEC,
  MIN_DURATION_SEC,
  MIN_TARGET_TOTAL_SEC,
  TARGET_TOTAL_STEP_SEC,
  distributeDurationsEvenly,
  formatClock,
  randomDurations,
  randomDurationsToMatchTotal,
  setPhotoDuration,
  totalDurationSec,
} from '../project/duration';
import type { Photo } from '../project/photos';
import { useProject } from '../project/ProjectProvider';

interface Props {
  onBack: () => void;
  onContinue: () => void;
}

const DEFAULT_RANDOM_MIN = 1;
const DEFAULT_RANDOM_MAX = 6;

function initialTargetTotal(photos: Photo[]): number {
  const current = Math.round(totalDurationSec(photos) / TARGET_TOTAL_STEP_SEC) * TARGET_TOTAL_STEP_SEC;
  return Math.min(MAX_TARGET_TOTAL_SEC, Math.max(MIN_TARGET_TOTAL_SEC, current || TARGET_TOTAL_STEP_SEC));
}

export function DurationsScreen({ onBack, onContinue }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { announce } = useAnnouncer();
  const { project, setPhotos, setDefaultDuration } = useProject();
  const photos = project?.photos ?? [];
  const audioTracks = project?.audioTracks ?? [];
  const audioTotalSec = totalKnownDurationSec(audioTracks);
  const defaultDurationSec = project?.defaultDurationSec ?? DEFAULT_DURATION_SEC;

  const [status, setStatus] = useState('');
  const [randomMin, setRandomMin] = useState(DEFAULT_RANDOM_MIN);
  const [randomMax, setRandomMax] = useState(DEFAULT_RANDOM_MAX);
  const [targetTotal, setTargetTotal] = useState(() => initialTargetTotal(photos));

  const say = (message: string) => {
    setStatus(message);
    announce(message);
  };

  const stepDefault = (delta: number) => {
    const next = Math.min(MAX_DURATION_SEC, Math.max(MIN_DURATION_SEC, defaultDurationSec + delta));
    setDefaultDuration(next);
    say(fmt.defaultDurationChanged(next));
  };

  const applyToAll = () => {
    if (photos.length === 0) return;
    setPhotos(photos.map((p) => ({ ...p, durationSec: defaultDurationSec })));
    say(fmt.appliedToAll(defaultDurationSec, photos.length));
  };

  const stepPhoto = (index: number, delta: number) => {
    const photo = photos[index];
    let next = Math.min(MAX_DURATION_SEC, Math.max(MIN_DURATION_SEC, photo.durationSec + delta));
    if (audioTotalSec != null) {
      // The total of every photo's duration can never exceed the combined audio length.
      const ceiling = audioTotalSec - (totalDurationSec(photos) - photo.durationSec);
      next = Math.min(next, Math.max(MIN_DURATION_SEC, ceiling));
    }
    setPhotos(setPhotoDuration(photos, index, next));
    say(fmt.durationChanged(photo.name, next));
  };

  /** The most a single photo may be set to right now, given the audio length budget (if any). */
  const photoCeiling = (photo: Photo) => {
    if (audioTotalSec == null) return MAX_DURATION_SEC;
    return Math.min(MAX_DURATION_SEC, audioTotalSec - (totalDurationSec(photos) - photo.durationSec));
  };

  // A single photo's random duration should never exceed the combined audio length either.
  const randomMaxCeiling = audioTotalSec == null ? MAX_DURATION_SEC : Math.min(MAX_DURATION_SEC, audioTotalSec);

  // The random range can never cross over: raising the minimum past the current
  // maximum pulls the maximum up with it, and lowering the maximum below the
  // current minimum pulls the minimum down, so the range stays valid at all times.
  const stepRandomMin = (delta: number) => {
    const next = Math.min(randomMaxCeiling, Math.max(MIN_DURATION_SEC, randomMin + delta));
    setRandomMin(next);
    if (next > randomMax) setRandomMax(next);
  };

  const stepRandomMax = (delta: number) => {
    const next = Math.min(randomMaxCeiling, Math.max(MIN_DURATION_SEC, randomMax + delta));
    setRandomMax(next);
    if (next < randomMin) setRandomMin(next);
  };

  const generateRandom = () => {
    if (photos.length === 0) return;
    setPhotos(randomDurations(photos, randomMin, randomMax));
    say(fmt.randomGenerated(randomMin, randomMax));
  };

  const distributeToAudio = () => {
    if (audioTotalSec == null || photos.length === 0) return;
    const updated = distributeDurationsEvenly(photos, audioTotalSec);
    setPhotos(updated);
    say(fmt.distributed(updated[0].durationSec, formatClock(audioTotalSec)));
  };

  const randomizeToAudio = () => {
    if (audioTotalSec == null || photos.length === 0) return;
    setPhotos(randomDurationsToMatchTotal(photos, audioTotalSec));
    say(fmt.randomizedToTotal(fmt.targetTotalValue(formatClock(audioTotalSec), audioTotalSec)));
  };

  const stepTargetTotal = (delta: number) => {
    setTargetTotal(Math.min(MAX_TARGET_TOTAL_SEC, Math.max(MIN_TARGET_TOTAL_SEC, targetTotal + delta)));
  };

  const targetTotalText = () => fmt.targetTotalValue(formatClock(targetTotal), targetTotal);

  const spreadToTarget = () => {
    if (photos.length === 0) return;
    const updated = distributeDurationsEvenly(photos, targetTotal);
    setPhotos(updated);
    say(fmt.spreadToTotal(updated[0].durationSec, targetTotalText()));
  };

  const randomizeToTarget = () => {
    if (photos.length === 0) return;
    setPhotos(randomDurationsToMatchTotal(photos, targetTotal));
    say(fmt.randomizedToTotal(targetTotalText()));
  };

  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('durationsTitle')}
      </h1>
      <p>{t('durationsIntro')}</p>

      <div className="duration-summary">
        <p>{fmt.totalDuration(totalDurationSec(photos))}</p>
        {audioTotalSec != null && (
          <p>{fmt.audioLengthSummary(formatClock(audioTotalSec), audioTotalSec, audioTracks.length)}</p>
        )}
      </div>

      {status && <p className="status">{status}</p>}

      <section aria-labelledby="default-duration-title" className="duration-default">
        <h2 id="default-duration-title">{t('defaultDurationLabel')}</h2>
        <p className="hint">{t('defaultDurationHint')}</p>
        <div className="duration-control">
          <button
            type="button"
            className="button button-secondary button-compact"
            aria-label={t('decreaseDefaultDuration')}
            disabled={defaultDurationSec <= MIN_DURATION_SEC}
            onClick={() => stepDefault(-DURATION_STEP_SEC)}
          >
            −
          </button>
          <span className="duration-value">{fmt.durationValue(defaultDurationSec)}</span>
          <button
            type="button"
            className="button button-secondary button-compact"
            aria-label={t('increaseDefaultDuration')}
            disabled={defaultDurationSec >= MAX_DURATION_SEC}
            onClick={() => stepDefault(DURATION_STEP_SEC)}
          >
            +
          </button>
        </div>
        <button
          type="button"
          className="button button-secondary section-action"
          disabled={photos.length === 0}
          onClick={applyToAll}
        >
          {t('applyToAllButton')}
        </button>
      </section>

      {audioTotalSec != null && (
        <section aria-labelledby="distribute-title" className="duration-default">
          <h2 id="distribute-title">{t('distributeTitle')}</h2>
          <p className="hint">{t('distributeIntro')}</p>
          <div className="audio-actions">
            <button type="button" className="button button-secondary" onClick={distributeToAudio}>
              {t('distributeButton')}
            </button>
            <button type="button" className="button button-secondary" onClick={randomizeToAudio}>
              {t('randomizeToAudioButton')}
            </button>
          </div>
        </section>
      )}

      <details className="more-options">
        <summary>{t('moreOptionsSummary')}</summary>

        <section aria-labelledby="random-durations-title" className="duration-default">
          <h2 id="random-durations-title">{t('randomDurationsTitle')}</h2>
          <p className="hint">{t('randomDurationsIntro')}</p>
          <div className="random-range">
            <div className="random-range-field">
              <span id="random-min-label">{t('minRandomLabel')}</span>
              <div className="duration-control" role="group" aria-labelledby="random-min-label">
                <button
                  type="button"
                  className="button button-secondary button-compact"
                  aria-label={t('decreaseMinRandom')}
                  disabled={randomMin <= MIN_DURATION_SEC}
                  onClick={() => stepRandomMin(-DURATION_STEP_SEC)}
                >
                  −
                </button>
                <span className="duration-value">{fmt.durationValue(randomMin)}</span>
                <button
                  type="button"
                  className="button button-secondary button-compact"
                  aria-label={t('increaseMinRandom')}
                  disabled={randomMin >= randomMaxCeiling}
                  onClick={() => stepRandomMin(DURATION_STEP_SEC)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="random-range-field">
              <span id="random-max-label">{t('maxRandomLabel')}</span>
              <div className="duration-control" role="group" aria-labelledby="random-max-label">
                <button
                  type="button"
                  className="button button-secondary button-compact"
                  aria-label={t('decreaseMaxRandom')}
                  disabled={randomMax <= MIN_DURATION_SEC}
                  onClick={() => stepRandomMax(-DURATION_STEP_SEC)}
                >
                  −
                </button>
                <span className="duration-value">{fmt.durationValue(randomMax)}</span>
                <button
                  type="button"
                  className="button button-secondary button-compact"
                  aria-label={t('increaseMaxRandom')}
                  disabled={randomMax >= randomMaxCeiling}
                  onClick={() => stepRandomMax(DURATION_STEP_SEC)}
                >
                  +
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="button button-secondary section-action"
            disabled={photos.length === 0}
            onClick={generateRandom}
          >
            {t('generateRandomButton')}
          </button>
        </section>

        <section aria-labelledby="target-total-title" className="duration-default">
          <h2 id="target-total-title">{t('targetTotalTitle')}</h2>
          <p className="hint">{t('targetTotalIntro')}</p>
          <div className="duration-control" role="group" aria-label={t('targetTotalTitle')}>
            <button
              type="button"
              className="button button-secondary button-compact"
              aria-label={t('decreaseTargetTotal')}
              disabled={targetTotal <= MIN_TARGET_TOTAL_SEC}
              onClick={() => stepTargetTotal(-TARGET_TOTAL_STEP_SEC)}
            >
              −
            </button>
            <span className="duration-value">{targetTotalText()}</span>
            <button
              type="button"
              className="button button-secondary button-compact"
              aria-label={t('increaseTargetTotal')}
              disabled={targetTotal >= MAX_TARGET_TOTAL_SEC}
              onClick={() => stepTargetTotal(TARGET_TOTAL_STEP_SEC)}
            >
              +
            </button>
          </div>
          <div className="audio-actions">
            <button type="button" className="button button-secondary" disabled={photos.length === 0} onClick={spreadToTarget}>
              {t('spreadToTotalButton')}
            </button>
            <button type="button" className="button button-secondary" disabled={photos.length === 0} onClick={randomizeToTarget}>
              {t('randomizeToTotalButton')}
            </button>
          </div>
        </section>

        <section aria-labelledby="durations-list-title">
          <h2 id="durations-list-title">{fmt.durationsHeading(photos.length)}</h2>
          {photos.length === 0 ? (
            <p>{t('noPhotosYet')}</p>
          ) : (
            <ol className="photo-list" role="list">
              {photos.map((photo, i) => (
                <li key={photo.id} className="photo-item">
                  <PhotoThumbnail photo={photo} />
                  <div className="photo-text">
                    <span className="photo-position">{fmt.position(i + 1, photos.length)}</span>
                    <bdi className="photo-name">{photo.name}</bdi>
                  </div>
                  <div className="duration-control">
                    <button
                      type="button"
                      className="button button-secondary button-compact"
                      aria-label={fmt.decreaseDurationLabel(i + 1, photo.name)}
                      disabled={photo.durationSec <= MIN_DURATION_SEC}
                      onClick={() => stepPhoto(i, -DURATION_STEP_SEC)}
                    >
                      −
                    </button>
                    <span className="duration-value">{fmt.durationValue(photo.durationSec)}</span>
                    <button
                      type="button"
                      className="button button-secondary button-compact"
                      aria-label={fmt.increaseDurationLabel(i + 1, photo.name)}
                      disabled={photo.durationSec >= photoCeiling(photo) - 0.001}
                      onClick={() => stepPhoto(i, DURATION_STEP_SEC)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </details>

      {photos.length > 0 && (
        <button type="button" className="button button-primary continue-action" onClick={onContinue}>
          {t('continueToExport')}
        </button>
      )}
      <button type="button" className="button button-secondary back" onClick={onBack}>
        {t('backToAudio')}
      </button>
    </>
  );
}
