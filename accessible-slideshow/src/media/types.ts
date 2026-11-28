/**
 * PROVISIONAL contract for media processing.
 *
 * Implemented by `createMediaRecorderExporter()` in `export.ts`, using Canvas + Web Audio +
 * MediaRecorder (see that file for the full rationale and browser-support notes from the
 * export spike). Screens must only talk to this interface, never to a specific library, so the
 * implementation can be swapped (e.g. for FFmpeg WASM) without touching any UI.
 */
export interface SlideInput {
  /** Local photo. Never uploaded anywhere. */
  file: Blob;
  durationSeconds: number;
}

export interface ExportJob {
  slides: SlideInput[];
  /** Zero or more audio files, played back to back in the order given. */
  audio: Blob[];
}

export interface ExportProgress {
  /** 0 to 1 */
  fraction: number;
  stage: string;
}

export interface ExportCapabilities {
  supported: boolean;
  /** Plain-language reason shown to the user when unsupported. */
  reason?: string;
}

export interface SlideshowExporter {
  checkSupport(): Promise<ExportCapabilities>;
  export(job: ExportJob, onProgress: (p: ExportProgress) => void, signal: AbortSignal): Promise<Blob>;
}
