import type { Photo } from './photos';

/** Bounds and defaults for per-photo duration, in seconds. */
export const MIN_DURATION_SEC = 0.5;
export const MAX_DURATION_SEC = 60;
export const DURATION_STEP_SEC = 0.5;
export const DEFAULT_DURATION_SEC = 3;

/** Keep a duration within the allowed range, rounded to the nearest step. */
export function clampDuration(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_DURATION_SEC;
  const rounded = Math.round(seconds / DURATION_STEP_SEC) * DURATION_STEP_SEC;
  return Math.min(MAX_DURATION_SEC, Math.max(MIN_DURATION_SEC, Math.round(rounded * 100) / 100));
}

/** Replace one photo's duration, clamped to the allowed range. Does not mutate the input. */
export function setPhotoDuration(photos: Photo[], index: number, seconds: number): Photo[] {
  if (index < 0 || index >= photos.length) return photos;
  const next = [...photos];
  next[index] = { ...next[index], durationSec: clampDuration(seconds) };
  return next;
}

/**
 * Spread a total duration evenly across all photos (e.g. to match an audio track).
 * Each photo gets the same share, clamped to the allowed range; the last photo
 * absorbs any leftover from rounding so the total stays close to the target.
 */
export function distributeDurationsEvenly(photos: Photo[], totalSeconds: number): Photo[] {
  if (photos.length === 0 || !Number.isFinite(totalSeconds) || totalSeconds <= 0) return photos;
  const share = clampDuration(totalSeconds / photos.length);
  return photos.map((p) => ({ ...p, durationSec: share }));
}

/** Give every photo an independent random duration between `min` and `max` seconds (inclusive, clamped, stepped). */
export function randomDurations(photos: Photo[], min: number, max: number): Photo[] {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return photos.map((p) => ({ ...p, durationSec: clampDuration(lo + Math.random() * (hi - lo)) }));
}

/** Bounds and defaults for a manually chosen target total slideshow length, in seconds. */
export const MIN_TARGET_TOTAL_SEC = 1;
export const MAX_TARGET_TOTAL_SEC = 3600;
export const TARGET_TOTAL_STEP_SEC = 5;

/**
 * Give every photo an independent random *share* of a chosen total (not necessarily equal shares,
 * unlike `distributeDurationsEvenly`), so durations vary but the total still lands close to the target.
 */
export function randomDurationsToMatchTotal(photos: Photo[], totalSeconds: number): Photo[] {
  if (photos.length === 0 || !Number.isFinite(totalSeconds) || totalSeconds <= 0) return photos;
  const weights = photos.map(() => Math.random() + 0.1); // never exactly zero
  const weightSum = weights.reduce((a, b) => a + b, 0);
  return photos.map((p, i) => ({ ...p, durationSec: clampDuration((weights[i] / weightSum) * totalSeconds) }));
}

export function totalDurationSec(photos: Photo[]): number {
  return Math.round(photos.reduce((sum, p) => sum + p.durationSec, 0) * 100) / 100;
}

/** "1:05" style formatting for display (minutes can exceed 59). */
export function formatClock(seconds: number): string {
  const whole = Math.round(seconds);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
