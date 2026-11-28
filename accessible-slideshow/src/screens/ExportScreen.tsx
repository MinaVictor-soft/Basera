import { useRef, useState } from 'react';
import { useAnnouncer } from '../a11y/Announcer';
import { useI18n } from '../i18n/I18nProvider';
import { FMT } from '../i18n/strings';
import { createMediaRecorderExporter } from '../media/export';
import { useProject } from '../project/ProjectProvider';

interface Props {
  onBack: () => void;
}

type ExportState = { kind: 'idle' } | { kind: 'running'; percent: number } | { kind: 'done' } | { kind: 'error' };

const exporter = createMediaRecorderExporter();

function downloadFileName(mimeType: string): string {
  // The actual container (MP4 vs WebM) depends on the browser that ran the export (see
  // export.ts); the downloaded file's extension must match it, or many players and OS file
  // associations that rely on the extension (rather than sniffing the content) will refuse it.
  return mimeType.includes('mp4') ? 'slideshow.mp4' : 'slideshow.webm';
}

export function ExportScreen({ onBack }: Props) {
  const { t, lang } = useI18n();
  const fmt = FMT[lang];
  const { announce } = useAnnouncer();
  const { project } = useProject();
  const photos = project?.photos ?? [];
  const audioTracks = project?.audioTracks ?? [];

  const [state, setState] = useState<ExportState>({ kind: 'idle' });
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoMimeType, setVideoMimeType] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);

  const say = (message: string) => {
    setStatus(message);
    announce(message);
  };

  const startExport = async () => {
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
      setVideoUrl(null);
    }
    const support = await exporter.checkSupport();
    if (!support.supported) {
      setState({ kind: 'error' });
      say(t('notSupportedStatus'));
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setState({ kind: 'running', percent: 0 });

    try {
      const blob = await exporter.export(
        {
          slides: photos.map((p) => ({ file: p.file, durationSeconds: p.durationSec })),
          audio: audioTracks.map((t2) => t2.file),
        },
        (progress) => setState({ kind: 'running', percent: Math.round(progress.fraction * 100) }),
        controller.signal,
      );
      setVideoUrl(URL.createObjectURL(blob));
      setVideoMimeType(blob.type);
      setState({ kind: 'done' });
      say(t('exportDoneStatus'));
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setState({ kind: 'idle' });
        say(t('exportCancelledStatus'));
        startButtonRef.current?.focus();
        return;
      }
      setState({ kind: 'error' });
      say(t('exportFailedStatus'));
    } finally {
      abortRef.current = null;
    }
  };

  const cancelExport = () => {
    abortRef.current?.abort();
  };

  return (
    <>
      <h1 tabIndex={-1} data-screen-heading>
        {t('exportTitle')}
      </h1>
      <p>{t('exportIntro')}</p>

      {status && <p className="status" role={state.kind === 'error' ? 'alert' : undefined}>{status}</p>}

      {state.kind === 'running' ? (
        <>
          <p aria-hidden="true">{fmt.exportProgress(state.percent)}</p>
          <button type="button" className="button button-secondary" onClick={cancelExport}>
            {t('cancelExportButton')}
          </button>
        </>
      ) : (
        <button
          ref={startButtonRef}
          type="button"
          className="button button-primary"
          disabled={photos.length === 0}
          onClick={startExport}
        >
          {t('startExportButton')}
        </button>
      )}

      {state.kind === 'done' && videoUrl && (
        <div className="duration-summary">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption -- generated locally from the user's own photos; no spoken content to caption */}
          <video src={videoUrl} controls className="audio-preview" data-testid="export-video" />
          <a
            className="button button-secondary section-action"
            href={videoUrl}
            download={downloadFileName(videoMimeType)}
          >
            {t('downloadVideoButton')}
          </a>
        </div>
      )}

      <button type="button" className="button button-secondary back" onClick={onBack}>
        {t('backToDurations')}
      </button>
    </>
  );
}
