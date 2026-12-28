/** El reporte de una carga: qué se cargó, qué se saltó y por qué. */
import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/common/Modal';
import { formatBytes, summarizeUpload } from '@/utils/docs';
import { formatDate } from '@/utils/format';
import type { DocUpload } from '@/types/api';

interface UploadReportModalProps {
  upload: DocUpload;
  onClose: () => void;
}

export function UploadReportModal({ upload, onClose }: UploadReportModalProps): React.ReactElement {
  const { t } = useTranslation();
  const report = upload.regd17_report ?? {};
  const summary = summarizeUpload(upload);
  const skipped = report.notes?.skipped ?? [];
  const ignored = report.ignored ?? [];

  const figure = (labelKey: string, value: number): React.ReactElement => (
    <div style={{ minWidth: 96 }}>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{value}</div>
      <div style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{t(labelKey)}</div>
    </div>
  );

  return (
    <Modal
      size="lg"
      onClose={onClose}
      header={
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {t('DOCS.REPORT_TITLE', { id: upload.regd17_index })}
          </div>
          <div style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>
            {upload.service} · {upload.regd17_by || '—'} · {formatDate(upload.regd17_created_at)} ·{' '}
            {upload.regd17_filename} ({formatBytes(upload.regd17_size)})
          </div>
        </div>
      }
    >
      {upload.regd17_error ? (
        <div className="cp-banner cp-banner--error" style={{ marginBottom: 'var(--cp-sp-4)' }}>
          {upload.regd17_error}
        </div>
      ) : null}

      <div style={{ display: 'flex', gap: 'var(--cp-sp-5)', flexWrap: 'wrap' }}>
        {figure('DOCS.FIG_CREATED', summary.created)}
        {figure('DOCS.FIG_UPDATED', summary.updated)}
        {figure('DOCS.FIG_UNCHANGED', summary.unchanged)}
        {figure('DOCS.FIG_SKIPPED', summary.skipped)}
        {figure('DOCS.FIG_ENDPOINTS', summary.endpointsCreated)}
        {report.mode === 'replace' ? figure('DOCS.FIG_RETIRED', summary.retired) : null}
      </div>

      {report.manifest ? (
        <p style={{ fontSize: 12, marginTop: 'var(--cp-sp-4)' }}>
          {t(
            report.manifest.result === 'created'
              ? 'DOCS.MANIFEST_CREATED'
              : 'DOCS.MANIFEST_UNCHANGED',
            { env: report.environment },
          )}
        </p>
      ) : (
        <p style={{ fontSize: 12, marginTop: 'var(--cp-sp-4)', color: 'var(--cp-text-secondary)' }}>
          {t('DOCS.NO_OPENAPI')}
        </p>
      )}

      {skipped.length > 0 ? (
        <section style={{ marginTop: 'var(--cp-sp-4)' }}>
          <h3 style={{ fontSize: 12 }}>{t('DOCS.SKIPPED_TITLE', { count: skipped.length })}</h3>
          <p style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{t('DOCS.SKIPPED_HINT')}</p>
          <ul
            className="cp-code"
            style={{ fontSize: 'var(--cp-fs-small)', maxHeight: 220, overflowY: 'auto', paddingLeft: 18 }}
          >
            {skipped.map((reason) => (
              <li key={reason} style={{ marginBottom: 4 }}>
                {reason}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {ignored.length > 0 ? (
        <section style={{ marginTop: 'var(--cp-sp-4)' }}>
          <h3 style={{ fontSize: 12 }}>{t('DOCS.IGNORED_TITLE', { count: ignored.length })}</h3>
          <p style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{t('DOCS.IGNORED_HINT')}</p>
          <ul
            className="cp-code"
            style={{ fontSize: 'var(--cp-fs-small)', maxHeight: 120, overflowY: 'auto', paddingLeft: 18 }}
          >
            {ignored.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </Modal>
  );
}
