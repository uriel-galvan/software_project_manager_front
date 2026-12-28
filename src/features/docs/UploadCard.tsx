/** Entregar un zip de documentación: servicio por su repo, modo, y seguimiento. */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePendingChanges } from '@/hooks/usePendingChanges';
import { ApiError } from '@/api/client';
import { createUpload, fetchUpload } from '@/api/docs.api';
import { Segmented } from '@/components/common/Segmented';
import type { SegmentedOption } from '@/components/common/Segmented';
import { formatBytes, isUploadActive, summarizeUpload } from '@/utils/docs';
import { UploadReportModal } from './UploadReportModal';
import type { DocUpload, Environment, ServiceSummary, UploadMode } from '@/types/api';
import type { SnackbarSeverity } from '@/types/ui';

const POLL_MS = 2000;
// Un zip grande tarda: pasado esto se deja de preguntar, no de procesar.
const POLL_MAX_MS = 5 * 60 * 1000;

interface UploadCardProps {
  /** Los servicios donde esta sesión puede entregar. */
  services: ServiceSummary[];
  defaultEnvironment: Environment;
  notify: (text: string, severity: SnackbarSeverity) => void;
  /** Una carga terminó: relee el historial y el catálogo. */
  onFinished: () => void;
}

export function UploadCard({
  services,
  defaultEnvironment,
  notify,
  onFinished,
}: UploadCardProps): React.ReactElement {
  const { t } = useTranslation();
  const withRepo = services.filter((service) => service.reg_repo_url);
  const withoutRepo = services.filter((service) => !service.reg_repo_url);

  const [slug, setSlug] = useState<string>('');
  const [mode, setMode] = useState<UploadMode>('merge');
  const environment = defaultEnvironment;
  const [isDragging, setIsDragging] = useState(false);
  const [trackingMessage, setTrackingMessage] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [current, setCurrent] = useState<DocUpload | null>(null);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = withRepo.find((service) => service.reg_slug === slug);
  const hasValidFile = Boolean(file && file.name.toLowerCase().endsWith('.zip'));
  const canSend = Boolean(selected && hasValidFile) && !isSending;
  usePendingChanges(Boolean(file), next => next.screen !== 'docs' || next.env !== defaultEnvironment);
  useEffect(() => { setFile(null); if (inputRef.current) inputRef.current.value = ''; }, [defaultEnvironment]);

  const modeOptions: SegmentedOption<UploadMode>[] = [
    { value: 'merge', label: t('DOCS.MODE_MERGE') },
    { value: 'replace', label: t('DOCS.MODE_REPLACE') },
  ];
  // Sigue la carga hasta que el worker termina (pending → processing → done|error).
  useEffect(() => {
    if (!current || !isUploadActive(current.regd17_status)) return undefined;
    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      if (Date.now() - startedAt > POLL_MAX_MS) {
        window.clearInterval(timer);
        setTrackingMessage(t('UX.UPLOAD_PENDING'));
        return;
      }
      fetchUpload(current.regd17_index)
        .then((fresh) => {
          setCurrent(fresh);
          if (isUploadActive(fresh.regd17_status)) return;
          window.clearInterval(timer);
          notify(
            t(fresh.regd17_status === 'done' ? 'DOCS.DONE_OK' : 'DOCS.DONE_ERROR'),
            fresh.regd17_status === 'done' ? 'success' : 'error',
          );
          onFinished();
        })
        .catch(() => setTrackingMessage(t('UX.UPLOAD_PENDING')));
    }, POLL_MS);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.regd17_index, current?.regd17_status]);

  const submit = (): void => {
    if (!selected || !file || !hasValidFile || isSending) return;
    setIsSending(true);
    setError('');
    setTrackingMessage('');
    createUpload(file, selected.reg_repo_url, mode, environment)
      .then((created) => {
        setCurrent(created);
        setFile(null);
        if (inputRef.current) inputRef.current.value = '';
        notify(t('DOCS.SENT'), 'success');
      })
      .catch((cause: unknown) =>
        setError(cause instanceof ApiError ? cause.message : String(cause)),
      )
      .finally(() => setIsSending(false));
  };

  const summary = current ? summarizeUpload(current) : null;

  return (
    <section className="cp-card">
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.UPLOAD_TITLE')}</h2>
        <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
          {t('DOCS.UPLOAD_HINT')}
        </span>
      </div>

      <div style={{ padding: 'var(--cp-sp-4)', display: 'grid', gap: 'var(--cp-sp-4)' }}>
        <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
          <span style={{ fontWeight: 600 }}>{t('DOCS.FIELD_SERVICE')}</span>
          <select
            className="cp-select"
            disabled={isSending}
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          >
            <option value="">{t('DOCS.CHOOSE_SERVICE')}</option>
            {withRepo.map((service) => (
              <option key={service.reg_slug} value={service.reg_slug}>
                {service.reg_name || service.reg_slug} ({service.reg_slug})
              </option>
            ))}
          </select>
          {selected ? (
            <span className="cp-code" style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
              {selected.reg_repo_url}
            </span>
          ) : null}
          {withoutRepo.length > 0 ? (
            <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
              {t('DOCS.NO_REPO', { services: withoutRepo.map((s) => s.reg_slug).join(', ') })}
            </span>
          ) : null}
        </label>

        <div style={{ display: 'flex', gap: 'var(--cp-sp-5)', flexWrap: 'wrap' }}>
          <div style={{ display: 'grid', gap: 4, fontSize: 12 }}>
            <span style={{ fontWeight: 600 }}>{t('DOCS.FIELD_MODE')}</span>
            <Segmented
              options={modeOptions}
              value={mode}
              onChange={setMode}
              ariaLabel={t('DOCS.FIELD_MODE')}
            />
            <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)', maxWidth: 360 }}>
              {t(mode === 'merge' ? 'DOCS.MODE_MERGE_HINT' : 'DOCS.MODE_REPLACE_HINT')}
            </span>
          </div>
          <div style={{ display: 'grid', gap: 4, fontSize: 12 }}>
            <span style={{ fontWeight: 600 }}>{t('DOCS.FIELD_ENV')}</span>
            <input className="cp-input cp-code" aria-label={t('UX.UPLOAD_DESTINATION')} readOnly value={environment} />
            <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)', maxWidth: 300 }}>
              {t('UX.UPLOAD_SCOPE')}
            </span>
          </div>
        </div>

        <div className={`hub-dropzone${isDragging ? ' hub-dropzone--active' : ''}`}
          onDragOver={event => { event.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={event => { event.preventDefault(); setIsDragging(false); if (!isSending) setFile(event.dataTransfer.files[0] || null); }}>
          <label style={{ display: 'grid', gap: 8 }}><strong>{t('UX.DROP_ZIP')}</strong>
            <input ref={inputRef} type="file" accept=".zip,application/zip" aria-label={t('DOCS.FIELD_ZIP')} disabled={isSending}
              onChange={event => setFile(event.target.files?.[0] || null)} />
          </label>
          {file && <div className="hub-read-actions"><span>{file.name} · {formatBytes(file.size)}</span><button type="button" className="cp-btn cp-btn--ghost" disabled={isSending} onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ''; }}>{t('UX.REMOVE_FILE')}</button></div>}
          {file && !hasValidFile && <p className="field-error" role="alert">{t('UX.ZIP_INVALID')}</p>}
        </div>
        <div className="hub-doc-destination"><strong>{t('UX.UPLOAD_DESTINATION')}: {selected?.reg_name || slug || t('UX.CHOOSE_SERVICE')} / {environment}</strong><p>{t('UX.UPLOAD_SCOPE')}</p></div>
        {trackingMessage && <p className="cp-banner cp-banner--warning" role="status">{trackingMessage}</p>}

        {error ? (
          <div className="cp-banner cp-banner--error" role="alert">
            {error}
          </div>
        ) : null}

        <div>
          <button type="button" className="cp-btn cp-btn--primary" disabled={!canSend} onClick={submit}>
            {isSending ? t('DOCS.SENDING') : t('DOCS.SEND')}
          </button>
        </div>

        {current ? (
          <div className="cp-banner" style={{ background: 'var(--cp-bg-tinted)', border: '1px solid var(--cp-border)' }}>
            <div style={{ flex: 1 }}>
              <strong>
                {t('DOCS.CURRENT', { id: current.regd17_index, service: current.service })}
              </strong>{' '}
              — {t(`DOCS.STATUS_${current.regd17_status.toUpperCase()}`)}
              {summary && !isUploadActive(current.regd17_status) ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}>
                  {' · '}
                  {t('DOCS.NOTES_SUMMARY', {
                    created: summary.created,
                    updated: summary.updated,
                    skipped: summary.skipped,
                  })}
                </span>
              ) : null}
            </div>
            {!isUploadActive(current.regd17_status) ? (
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setIsReportOpen(true)}>
                {t('DOCS.SEE_REPORT')}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {isReportOpen && current ? (
        <UploadReportModal upload={current} onClose={() => setIsReportOpen(false)} />
      ) : null}
    </section>
  );
}
