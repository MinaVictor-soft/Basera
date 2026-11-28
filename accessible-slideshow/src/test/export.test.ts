import { createMediaRecorderExporter, pickSupportedMimeType } from '../media/export';

describe('createMediaRecorderExporter', () => {
  it('reports export as unsupported rather than throwing when the browser has no MediaRecorder (e.g. this test environment)', async () => {
    const exporter = createMediaRecorderExporter();
    const result = await exporter.checkSupport();
    // jsdom has no MediaRecorder/canvas.captureStream, so this must degrade gracefully.
    expect(result.supported).toBe(false);
    expect(typeof result.reason).toBe('string');
  });

  it('rejects immediately with a clear error instead of hanging when unsupported', async () => {
    const exporter = createMediaRecorderExporter();
    const controller = new AbortController();
    await expect(
      exporter.export({ slides: [], audio: [] }, () => {}, controller.signal),
    ).rejects.toThrow();
  });
});

describe('pickSupportedMimeType', () => {
  it('returns null when MediaRecorder is not available', () => {
    expect(pickSupportedMimeType()).toBeNull();
  });
});
