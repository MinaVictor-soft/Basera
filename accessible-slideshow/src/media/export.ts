import type { ExportCapabilities, ExportJob, ExportProgress, SlideshowExporter } from './types';

/**
 * Export spike: turns the chosen photos (each shown for its own duration) and audio files into
 * a single video file, entirely in the browser (Canvas + Web Audio + MediaRecorder). No upload,
 * no server, no large WebAssembly download.
 *
 * Format: MP4 (H.264/AAC) is used when the browser supports it (confirmed on Safari/iOS since
 * 14.3, see WebKit's own MediaRecorder announcement); otherwise it falls back to WebM, which is
 * what Chrome/Firefox support instead. Which one you get depends entirely on the browser actually
 * running the export - `checkSupport()` reports whether export is possible at all, but not which
 * container format will be used; call `pickSupportedMimeType()` directly to find out ahead of time.
 *
 * This has only been exercised in a desktop browser so far. Per the spec, it must still be
 * validated on real Android and iOS browsers before being relied on - see the README.
 */

const CANDIDATE_MIME_TYPES = [
  'video/mp4;codecs=avc1.42001E,mp4a.40.2',
  'video/mp4;codecs=h264,aac',
  'video/mp4',
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
];

type CaptureCapableCanvas = HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream };

export function pickSupportedMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const type of CANDIDATE_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return null;
}

async function loadImage(file: Blob): Promise<{ img: HTMLImageElement; url: string }> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  return { img, url };
}

function drawContained(ctx: CanvasRenderingContext2D, img: HTMLImageElement, width: number, height: number) {
  const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
}

export interface MediaRecorderExporterOptions {
  width?: number;
  height?: number;
  fps?: number;
  /** Higher values reduce compression artifacts on detailed photos/screenshots. */
  videoBitsPerSecond?: number;
}

export function createMediaRecorderExporter(options: MediaRecorderExporterOptions = {}): SlideshowExporter {
  const { width = 1280, height = 720, fps = 30, videoBitsPerSecond = 5_000_000 } = options;

  async function checkSupport(): Promise<ExportCapabilities> {
    if (typeof document === 'undefined') return { supported: false, reason: 'No page is available to render the video.' };
    if (typeof MediaRecorder === 'undefined') {
      return { supported: false, reason: 'Video recording is not available in this browser.' };
    }
    const probe = document.createElement('canvas') as CaptureCapableCanvas;
    if (typeof probe.captureStream !== 'function') {
      return { supported: false, reason: 'Capturing video from the slideshow preview is not supported in this browser.' };
    }
    if (!pickSupportedMimeType()) {
      return { supported: false, reason: 'No supported video format (MP4 or WebM) was found in this browser.' };
    }
    return { supported: true };
  }

  async function doExport(job: ExportJob, onProgress: (p: ExportProgress) => void, signal: AbortSignal): Promise<Blob> {
    const { slides, audio } = job;
    if (slides.length === 0) throw new Error('No photos to export.');

    const mimeType = pickSupportedMimeType();
    if (!mimeType) throw new Error('Video export is not supported in this browser.');

    const canvas = document.createElement('canvas') as CaptureCapableCanvas;
    canvas.width = width;
    canvas.height = height;
    if (typeof canvas.captureStream !== 'function') throw new Error('Video export is not supported in this browser.');
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) throw new Error('Canvas drawing is not available.');
    ctx2d.imageSmoothingEnabled = true;
    ctx2d.imageSmoothingQuality = 'high';

    onProgress({ fraction: 0, stage: 'preparing' });
    const totalDurationSec = slides.reduce((sum, s) => sum + s.durationSeconds, 0) || 1;
    const loaded = await Promise.all(slides.map((s) => loadImage(s.file)));
    const images = loaded.map((l) => l.img);

    // The time (in seconds from the start) at which each slide's hold period ends, so the
    // currently-due slide can be found from elapsed real time alone (see the draw loop below).
    let acc = 0;
    const slideEndsAt = slides.map((s) => (acc += s.durationSeconds));

    const canvasStream = canvas.captureStream(fps);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    let audioCtx: AudioContext | null = null;
    if (audio.length > 0) {
      audioCtx = new AudioContext();
      // Browsers can create a new AudioContext already suspended (autoplay policy), especially
      // once an `await` has happened since the triggering click; without resuming it explicitly,
      // every connected source stays silent even though decoding/scheduling succeeds - the
      // exported file would have a silent audio track with no error raised anywhere.
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      const destination = audioCtx.createMediaStreamDestination();
      // Decode every clip up front (this is the slow, async part) BEFORE scheduling any of them.
      // Scheduling with `start(when)` while still decoding later clips let the AudioContext's own
      // clock run ahead of the `cursor` we computed before decoding started, so clips could already
      // be scheduled in the past (and thus play immediately, out of order) by the time they ran.
      const buffers = await Promise.all(audio.map((clip) => clip.arrayBuffer().then((ab) => audioCtx!.decodeAudioData(ab))));
      let cursor = audioCtx.currentTime;
      for (const buffer of buffers) {
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(destination);
        source.start(cursor);
        cursor += buffer.duration;
      }
      tracks.push(...destination.stream.getAudioTracks());
    }

    const combined = new MediaStream(tracks);
    const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const stopped = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = (e) => reject((e as unknown as { error?: Error }).error ?? new Error('Recording failed.'));
    });

    // No timeslice: a single final Blob from `stop()` is one properly-muxed container with a
    // correct seek index/duration. Concatenating multiple `ondataavailable` chunks from a
    // timeslice is NOT equivalent to one valid file - it broke both seeking (scrubbing didn't
    // work in strict players like Windows Media Player) and, it turned out, the audio track
    // itself (silent on playback) in testing.
    recorder.start();
    onProgress({ fraction: 0, stage: 'recording' });

    let cancelled = false;
    const onAbort = () => {
      cancelled = true;
    };
    signal.addEventListener('abort', onAbort);

    try {
      await new Promise<void>((resolve) => {
        const overallStart = performance.now();
        const tick = () => {
          if (cancelled) {
            resolve();
            return;
          }
          const elapsedSec = (performance.now() - overallStart) / 1000;
          if (elapsedSec >= totalDurationSec) {
            onProgress({ fraction: 1, stage: 'recording' });
            resolve();
            return;
          }
          // Redraw every tick, even if the slide hasn't changed: this keeps the canvas
          // continuously "dirty" so captureStream reliably keeps emitting frames instead of
          // silently dropping a slide's hold period on browsers/devices that only capture on
          // repaint (this was the cause of photos sometimes not appearing in the exported video).
          const index = slideEndsAt.findIndex((end) => elapsedSec < end);
          drawContained(ctx2d, images[index === -1 ? images.length - 1 : index], width, height);
          onProgress({ fraction: elapsedSec / totalDurationSec, stage: 'recording' });
          // A timer (not requestAnimationFrame) keeps advancing even if this tab loses focus
          // mid-export; elapsed time is computed from the clock either way, so playback position
          // self-corrects rather than getting stuck on one slide if ticks are ever delayed.
          setTimeout(tick, 1000 / fps);
        };
        tick();
      });
    } finally {
      signal.removeEventListener('abort', onAbort);
      if (recorder.state !== 'inactive') recorder.stop();
      combined.getTracks().forEach((t) => t.stop());
      await stopped;
      if (audioCtx) await audioCtx.close();
      // Only revoke now that nothing will draw these images again: revoking earlier (e.g. right
      // after decode) is a known rough edge in some engines if the image is redrawn much later.
      loaded.forEach((l) => URL.revokeObjectURL(l.url));
    }

    if (cancelled) throw new DOMException('Export cancelled', 'AbortError');

    onProgress({ fraction: 1, stage: 'done' });
    return new Blob(chunks, { type: mimeType });
  }

  return { checkSupport, export: doExport };
}
