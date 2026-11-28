/**
 * PROVISIONAL contract for media processing.
 *
 * Nothing implements this yet. The export approach (FFmpeg WASM vs. browser
 * APIs such as WebCodecs / MediaRecorder) will be chosen only after the export
 * spike has been run on real Android and iOS browsers (build step 5).
 * Screens must only talk to this interface, never to a specific library,
 * so the implementation can be swapped without touching any UI.
 */
export interface SlideInput {
  /** Local photo. Never uploaded anywhere. */
  file: Blob;
  durationSeconds: number;
}

export interface ExportJob {
  slides: SlideInput[];
  audio: Blob;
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
