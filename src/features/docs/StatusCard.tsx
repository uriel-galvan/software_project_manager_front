/** Estado de la documentación por servicio: cobertura, desfase y notas huérfanas. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDocStatus } from '@/api/docs.api';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { attentionCount, coverageTone, shortCommit, staleReasonKey } from '@/utils/docs';
import type { DocServiceStatus, DocStatus } from '@/types/api';

const COLUMNS = '1fr 90px 90px 90px 90px 110px 90px';

const TONE_COLOR: Record<'ok' | 'warn' | 'bad', string> = {
  ok: 'var(--cp-success)',
  warn: 'var(--cp-warning)',
  bad: 'var(--cp-error)',
};

interface StatusCardProps {
  environment: string;
  /** Cambia cuando termina una carga: la cobertura se relee. */
  refreshKey: number;
}

export function StatusCard({ environment, refreshKey }: StatusCardProps): React.ReactElement {
  const { t } = useTranslation();
  const overview = useAsync<DocStatus>(
    (signal) => fetchDocStatus(environment, undefined, signal),
    [environment, refreshKey],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const detail = useAsync<DocStatus | null>(
    (signal) => (selected ? fetchDocStatus(environment, selected, signal) : Promise.resolve(null)),
    [environment, selected, refreshKey],
  );

  const services: DocServiceStatus[] = overview.data?.services ?? [];

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.STATE_TITLE')}</h2>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          style={{ marginLeft: 'auto' }}
          onClick={overview.reload}
        >
          {t('COMMON.RETRY')}
        </button>
      </div>
      <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', padding: '0 16px 8px' }}>
        {t('DOCS.STATE_HINT')}
      </div>

      <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('DOCS.COL_SERVICE')}</span>
        <span className="cp-num">{t('DOCS.STATE_COVERAGE')}</span>
        <span className="cp-num">{t('DOCS.STATE_PENDING')}</span>
        <span className="cp-num">{t('DOCS.STATE_STALE')}</span>
        <span className="cp-num">{t('DOCS.STATE_UNVERIFIED')}</span>
        <span className="cp-num">{t('DOCS.STATE_ORPHANS')}</span>
        <span className="cp-num">{t('DOCS.STATE_TOTAL')}</span>
      </div>

      {overview.isLoading ? <TableSkeleton rows={3} columns={COLUMNS} /> : null}
      {!overview.isLoading && overview.error ? (
        <EmptyState compact icon="lock" title={t('DOCS.STATE_ERROR')} body={overview.error.message} />
      ) : null}
      {!overview.isLoading && !overview.error && services.length === 0 ? (
        <EmptyState compact icon="inventory_2" title={t('DOCS.STATE_EMPTY')} />
      ) : null}

      {services.map((row) => (
        <div
          key={row.service}
          className="cp-trow cp-trow--clickable"
          style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)', fontSize: 12 }}
          role="button"
          tabIndex={0}
          aria-expanded={selected === row.service}
          onClick={() => setSelected(selected === row.service ? null : row.service)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') setSelected(selected === row.service ? null : row.service);
          }}
        >
          <span className="cp-code cp-ellipsis">{row.service}</span>
          <span className="cp-num" style={{ color: TONE_COLOR[coverageTone(row)], fontWeight: 600 }}>
            {row.coverage_pct}%
          </span>
          <span className="cp-num">{row.pending}</span>
          <span className="cp-num" style={{ color: row.stale ? 'var(--cp-error)' : undefined }}>
            {row.stale}
          </span>
          <span className="cp-num">{row.unverified}</span>
          <span className="cp-num">{row.orphan_notes}</span>
          <span className="cp-num">{row.total}</span>
        </div>
      ))}

      {selected ? <StatusDetail service={selected} status={detail.data} isLoading={detail.isLoading} /> : null}
    </section>
  );
}

interface StatusDetailProps {
  service: string;
  status: DocStatus | null;
  isLoading: boolean;
}

function StatusDetail({ service, status, isLoading }: StatusDetailProps): React.ReactElement {
  const { t } = useTranslation();
  if (isLoading || !status) return <TableSkeleton rows={2} columns="1fr" />;

  const row = status.services[0];
  const stale = status.stale ?? [];
  const pending = status.pending ?? [];
  const orphans = status.orphan_notes ?? [];
  const nothing = row ? attentionCount(row) === 0 : true;

  return (
    <div style={{ padding: '8px 16px 16px', fontSize: 12 }}>
      <h3 style={{ fontSize: 13, marginBottom: 6 }}>{t('DOCS.STATE_DETAIL', { service })}</h3>
      {nothing ? (
        <div style={{ color: 'var(--cp-text-secondary)' }}>{t('DOCS.STATE_ALL_GOOD')}</div>
      ) : null}

      {stale.length > 0 ? (
        <>
          <div style={{ fontWeight: 600, margin: '8px 0 4px' }}>{t('DOCS.STATE_STALE_LIST')}</div>
          {stale.map((endpoint) => (
            <div key={endpoint.id} style={{ padding: '3px 0' }}>
              <span className="cp-code">
                {endpoint.method} {endpoint.path}
              </span>
              {' — '}
              {(endpoint.stale_reasons ?? []).map((reason) => t(staleReasonKey(reason))).join(' + ')}
              {endpoint.changed_functions?.length ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}>
                  {' · '}
                  {t('DOCS.STATE_FUNCTIONS', { list: endpoint.changed_functions.join(', ') })}
                </span>
              ) : null}
              {endpoint.documented_commit || endpoint.head_commit ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}>
                  {' · '}
                  {shortCommit(endpoint.documented_commit)} → {shortCommit(endpoint.head_commit)}
                </span>
              ) : null}
            </div>
          ))}
        </>
      ) : null}

      {pending.length > 0 ? (
        <>
          <div style={{ fontWeight: 600, margin: '8px 0 4px' }}>
            {t('DOCS.STATE_PENDING_LIST', { count: row?.pending ?? pending.length })}
          </div>
          {pending.slice(0, 15).map((endpoint) => (
            <div key={endpoint.id} className="cp-code" style={{ padding: '2px 0' }}>
              {endpoint.method} {endpoint.path}
            </div>
          ))}
          {pending.length > 15 ? (
            <div style={{ color: 'var(--cp-text-secondary)' }}>
              {t('DOCS.STATE_MORE', { count: (row?.pending ?? pending.length) - 15 })}
            </div>
          ) : null}
        </>
      ) : null}

      {orphans.length > 0 ? (
        <>
          <div style={{ fontWeight: 600, margin: '8px 0 4px' }}>{t('DOCS.STATE_ORPHAN_LIST')}</div>
          {orphans.map((slug) => (
            <div key={slug} className="cp-code" style={{ padding: '2px 0' }}>
              {slug}
            </div>
          ))}
        </>
      ) : null}
    </div>
  );
}
