/** Historial de cargas de los servicios que administras. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchUploads } from '@/api/docs.api';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { formatBytes, summarizeUpload } from '@/utils/docs';
import { formatDate } from '@/utils/format';
import { UploadReportModal } from './UploadReportModal';
import type { DocUpload, UploadStatus } from '@/types/api';

const COLUMNS = '150px 1fr 110px 70px 90px 100px 1fr 80px';

const STATUSES: readonly UploadStatus[] = ['done', 'error', 'processing', 'pending'];

const STATUS_COLOR: Record<UploadStatus, string> = {
  pending: 'var(--cp-text-secondary)',
  processing: 'var(--cp-primary-500)',
  done: 'var(--cp-success)',
  error: 'var(--cp-error)',
};

interface UploadsTableProps {
  /** Cambia cuando termina una carga nueva: dispara una relectura. */
  refreshKey: number;
}

export function UploadsTable({ refreshKey }: UploadsTableProps): React.ReactElement {
  const { t } = useTranslation();
  const uploads = useAsync<DocUpload[]>((signal) => fetchUploads(signal), [refreshKey]);
  const [opened, setOpened] = useState<DocUpload | null>(null);
  const [serviceFilter, setServiceFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<UploadStatus | ''>('');
  const all = uploads.data ?? [];
  const serviceOptions = [...new Set(all.map((upload) => upload.service))].sort();
  const rows = all.filter((upload) => (!serviceFilter || upload.service === serviceFilter) && (!statusFilter || upload.regd17_status === statusFilter));

  return (
    <>
    <div className="hub-catalog-filters hub-history-filters">
      <label className="hub-catalog-select">
        {t('UX.HIST_FILTER_SERVICE')}
        <select className="cp-select" value={serviceFilter} onChange={(event) => setServiceFilter(event.target.value)}>
          <option value="">{t('UX.HIST_ALL')}</option>
          {serviceOptions.map((slug) => <option key={slug} value={slug}>{slug}</option>)}
        </select>
      </label>
      <label className="hub-catalog-select">
        {t('UX.HIST_FILTER_RESULT')}
        <select className="cp-select" value={statusFilter} onChange={(event) => setStatusFilter(STATUSES.find((status) => status === event.target.value) ?? '')}>
          <option value="">{t('UX.HIST_ALL')}</option>
          {STATUSES.map((status) => <option key={status} value={status}>{t(`DOCS.STATUS_${status.toUpperCase()}`)}</option>)}
        </select>
      </label>
    </div>
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-4)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.HISTORY_TITLE')}</h2>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          style={{ marginLeft: 'auto' }}
          onClick={uploads.reload}
        >
          {t('COMMON.RETRY')}
        </button>
      </div>

      <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('DOCS.COL_DATE')}</span>
        <span>{t('DOCS.COL_SERVICE')}</span>
        <span>{t('DOCS.COL_BY')}</span>
        <span>{t('DOCS.COL_SOURCE')}</span>
        <span>{t('DOCS.COL_MODE')}</span>
        <span>{t('DOCS.COL_STATUS')}</span>
        <span>{t('DOCS.COL_NOTES')}</span>
        <span className="cp-num">{t('DOCS.COL_SIZE')}</span>
      </div>

      {uploads.isLoading ? <TableSkeleton rows={3} columns={COLUMNS} /> : null}
      {!uploads.isLoading && uploads.error ? (
        <EmptyState
          compact
          icon="lock"
          title={t('DOCS.HISTORY_FORBIDDEN')}
          body={uploads.error.message}
        />
      ) : null}
      {!uploads.isLoading && !uploads.error && rows.length === 0 ? (
        <EmptyState compact icon="inventory_2" title={t('DOCS.HISTORY_EMPTY')} />
      ) : null}

      {rows.map((upload) => {
        const summary = summarizeUpload(upload);
        return (
          <div
            key={upload.regd17_index}
            className="cp-trow cp-trow--clickable"
            style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}
            role="button"
            tabIndex={0}
            onClick={() => setOpened(upload)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') setOpened(upload);
            }}
          >
            <span>{formatDate(upload.regd17_created_at)}</span>
            <span className="cp-code cp-ellipsis">{upload.service}</span>
            <span className="cp-ellipsis">{upload.regd17_by || '—'}</span>
            <span>{upload.regd17_source.toUpperCase()}</span>
            <span>{t(`DOCS.MODE_${upload.regd17_mode.toUpperCase()}`)}</span>
            <span style={{ color: STATUS_COLOR[upload.regd17_status], fontWeight: 600 }}>
              {t(`DOCS.STATUS_${upload.regd17_status.toUpperCase()}`)}
            </span>
            <span style={{ color: 'var(--cp-text-secondary)' }}>
              {t('DOCS.NOTES_SUMMARY', {
                created: summary.created,
                updated: summary.updated,
                skipped: summary.skipped,
              })}
            </span>
            <span className="cp-num">{formatBytes(upload.regd17_size)}</span>
          </div>
        );
      })}

      {opened ? <UploadReportModal upload={opened} onClose={() => setOpened(null)} /> : null}
    </section>
    <p className="hub-muted hub-history-note">{t('UX.HIST_FOOTER')}</p>
    </>
  );
}
