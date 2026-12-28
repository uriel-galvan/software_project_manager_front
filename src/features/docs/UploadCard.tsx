/** Entregar un zip de documentación: servicio por su repo, modo, y seguimiento. */
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePendingChanges } from '@/hooks/usePendingChanges';
import { ApiError } from '@/api/client';
import { createUpload, fetchUpload } from '@/api/docs.api';
import { FormStep } from '@/components/common/FormStep';
import { isUploadActive, summarizeUpload } from '@/utils/docs';
import { UploadDropzone } from './UploadDropzone';
import { UploadModeChoice } from './UploadModeChoice';
import { UploadReportModal } from './UploadReportModal';
import { UploadSideSummary } from './UploadSideSummary';
import type { DocServiceStatus, DocUpload, Environment, ServiceSummary, UploadMode } from '@/types/api';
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
  /** Estado de documentación de los servicios, para el resumen lateral. */
  statuses: DocServiceStatus[];
  onOpenCoverage: () => void;
}

export function UploadCard(props: UploadCardProps): React.ReactElement {
  const { services, defaultEnvironment, notify, onFinished, onOpenCoverage } = props;
  const { t } = useTranslation();
  const withRepo = services.filter((service) => service.reg_repo_url);
  const withoutRepo = services.filter((service) => !service.reg_repo_url);

  const [slug, setSlug] = useState<string>('');
  const [mode, setMode] = useState<UploadMode>('merge');
  const environment = defaultEnvironment;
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

  const onFile = (next: File | null): void => {
    setFile(next);
    if (!next && inputRef.current) inputRef.current.value = '';
  };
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
  const status = props.statuses.find((row) => row.service === slug) ?? null;

  return (
    <div className="hub-upload-layout">
      <section className="cp-card hub-upload-form">
        <FormStep number={1} title={t('UX.UPLOAD_STEP_SERVICE')} isDone={Boolean(selected)}>
          <select className="cp-select" aria-label={t('DOCS.FIELD_SERVICE')} disabled={isSending} value={slug} onChange={(event) => setSlug(event.target.value)}>
            <option value="">{t('DOCS.CHOOSE_SERVICE')}</option>
            {withRepo.map((service) => (
              <option key={service.reg_slug} value={service.reg_slug}>{service.reg_name || service.reg_slug} · {service.reg_slug}</option>
            ))}
          </select>
          {selected ? <span className="cp-code hub-muted">{selected.reg_repo_url}</span> : null}
          {withoutRepo.length > 0 ? (
            <span className="hub-muted">{t('DOCS.NO_REPO', { services: withoutRepo.map((s) => s.reg_slug).join(', ') })}</span>
          ) : null}
        </FormStep>

        <FormStep number={2} title={t('UX.UPLOAD_STEP_MODE')} isDone={Boolean(selected)}>
          <UploadModeChoice mode={mode} disabled={isSending} env={defaultEnvironment} onChange={setMode} />
        </FormStep>

        <FormStep number={3} title={t('UX.UPLOAD_STEP_FILE')} isDone={hasValidFile}>
          <UploadDropzone file={file} isValid={hasValidFile} disabled={isSending} inputRef={inputRef} onFile={onFile} helpText={t('UX.ZIP_HELP_BODY', { env: environment })} />
          <p className="hub-muted hub-upload-destination">
            <strong>{t('UX.UPLOAD_DESTINATION')}: {selected?.reg_name || slug || t('UX.CHOOSE_SERVICE')} / {environment}.</strong> {t('UX.UPLOAD_SCOPE')}
          </p>
          {trackingMessage ? <p className="cp-banner cp-banner--warning" role="status">{trackingMessage}</p> : null}
          {error ? <div className="cp-banner cp-banner--error" role="alert">{error}</div> : null}
          {current ? (
            <div className="cp-banner hub-upload-current">
              <div>
                <strong>{t('DOCS.CURRENT', { id: current.regd17_index, service: current.service })}</strong>{' '}
                — {t(`DOCS.STATUS_${current.regd17_status.toUpperCase()}`)}
                {summary && !isUploadActive(current.regd17_status) ? (
                  <span className="hub-muted"> · {t('DOCS.NOTES_SUMMARY', { created: summary.created, updated: summary.updated, skipped: summary.skipped })}</span>
                ) : null}
              </div>
              {!isUploadActive(current.regd17_status) ? (
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setIsReportOpen(true)}>{t('DOCS.SEE_REPORT')}</button>
              ) : null}
            </div>
          ) : null}
        </FormStep>

        <footer className="hub-upload-footer">
          <p className="hub-muted">{t('UX.UPLOAD_FOOTER')}</p>
          <button type="button" className="cp-btn cp-btn--primary" disabled={!canSend} onClick={submit}>
            {isSending ? t('DOCS.SENDING') : t('UX.UPLOAD_SUBMIT')}
          </button>
        </footer>
      </section>

      {selected ? <UploadSideSummary serviceName={selected.reg_name || selected.reg_slug} status={status} onOpenCoverage={onOpenCoverage} /> : null}

      {isReportOpen && current ? <UploadReportModal upload={current} onClose={() => setIsReportOpen(false)} /> : null}
    </div>
  );
}
