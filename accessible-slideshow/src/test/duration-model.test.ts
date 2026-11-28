import { isAudioFile } from '../project/audio';
import {
  clampDuration,
  distributeDurationsEvenly,
  formatClock,
  randomDurations,
  randomDurationsToMatchTotal,
  setPhotoDuration,
  totalDurationSec,
} from '../project/duration';
import { mergePhotos } from '../project/photos';
import type { Photo } from '../project/photos';

const jpg = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: 'image/jpeg', lastModified: 1 });
const mp3 = (name: string) => new File([new Uint8Array(10)], name, { type: 'audio/mpeg', lastModified: 1 });

describe('clampDuration', () => {
  it('keeps values within range, rounded to the 0.5s step', () => {
    expect(clampDuration(3.3)).toBe(3.5);
    expect(clampDuration(3.2)).toBe(3);
  });

  it('clamps below the minimum and above the maximum', () => {
    expect(clampDuration(0)).toBe(0.5);
    expect(clampDuration(1000)).toBe(60);
  });

  it('falls back to the default for non-finite input', () => {
    expect(clampDuration(NaN)).toBe(3);
  });
});

describe('setPhotoDuration', () => {
  it('updates only the targeted photo, clamped', () => {
    const photos = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2)]).photos;
    const next = setPhotoDuration(photos, 1, 9.9);
    expect(next[0].durationSec).toBe(photos[0].durationSec);
    expect(next[1].durationSec).toBe(10);
  });

  it('is a no-op for an out-of-range index', () => {
    const photos = mergePhotos([], [jpg('a.jpg')]).photos;
    expect(setPhotoDuration(photos, 5, 10)).toBe(photos);
  });
});

describe('distributeDurationsEvenly', () => {
  it('gives every photo an equal share of the total', () => {
    const photos = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2), jpg('c.jpg', 3), jpg('d.jpg', 4)]).photos;
    const next = distributeDurationsEvenly(photos, 20);
    expect(next.map((p: Photo) => p.durationSec)).toEqual([5, 5, 5, 5]);
  });

  it('is a no-op for an empty list or a non-positive total', () => {
    const photos = mergePhotos([], [jpg('a.jpg')]).photos;
    expect(distributeDurationsEvenly([], 20)).toEqual([]);
    expect(distributeDurationsEvenly(photos, 0)).toBe(photos);
  });
});

describe('randomDurations', () => {
  it('gives every photo an independent duration within the given range', () => {
    const photos = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2), jpg('c.jpg', 3)]).photos;
    const next = randomDurations(photos, 2, 5);
    for (const p of next) {
      expect(p.durationSec).toBeGreaterThanOrEqual(2);
      expect(p.durationSec).toBeLessThanOrEqual(5);
    }
    expect(next).toHaveLength(photos.length);
  });

  it('works the same if min and max are given in reverse order', () => {
    const photos = mergePhotos([], [jpg('a.jpg')]).photos;
    const next = randomDurations(photos, 10, 1);
    expect(next[0].durationSec).toBeGreaterThanOrEqual(1);
    expect(next[0].durationSec).toBeLessThanOrEqual(10);
  });

  it('gives a fixed duration when min equals max', () => {
    const photos = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2)]).photos;
    const next = randomDurations(photos, 4, 4);
    expect(next.map((p: Photo) => p.durationSec)).toEqual([4, 4]);
  });
});

describe('randomDurationsToMatchTotal', () => {
  it('gives every photo a duration within bounds, summing close to the target', () => {
    const photos = mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2), jpg('c.jpg', 3), jpg('d.jpg', 4)]).photos;
    const next = randomDurationsToMatchTotal(photos, 20);
    for (const p of next) {
      expect(p.durationSec).toBeGreaterThanOrEqual(0.5);
    }
    // not necessarily equal shares (unlike distributeDurationsEvenly)
    const sum = next.reduce((acc, p) => acc + p.durationSec, 0);
    expect(sum).toBeGreaterThan(10);
    expect(sum).toBeLessThan(30);
  });

  it('is a no-op for an empty list or a non-positive total', () => {
    const photos = mergePhotos([], [jpg('a.jpg')]).photos;
    expect(randomDurationsToMatchTotal([], 20)).toEqual([]);
    expect(randomDurationsToMatchTotal(photos, 0)).toBe(photos);
  });
});

describe('totalDurationSec', () => {
  it('sums every photo duration', () => {
    const photos = distributeDurationsEvenly(mergePhotos([], [jpg('a.jpg'), jpg('b.jpg', 2)]).photos, 7);
    expect(totalDurationSec(photos)).toBe(7);
  });
});

describe('formatClock', () => {
  it('formats seconds as m:ss', () => {
    expect(formatClock(5)).toBe('0:05');
    expect(formatClock(65)).toBe('1:05');
    expect(formatClock(125)).toBe('2:05');
  });
});

describe('isAudioFile', () => {
  it('accepts audio MIME types and rejects others', () => {
    expect(isAudioFile(mp3('song.mp3'))).toBe(true);
    expect(isAudioFile(jpg('a.jpg'))).toBe(false);
  });

  it('accepts a known audio extension when MIME type is empty (some Android pickers)', () => {
    const f = new File(['x'], 'voice.m4a', { type: '' });
    expect(isAudioFile(f)).toBe(true);
  });
});
