/**
 * Avance de la documentación por servicio: documentado (hay nota) y vigente (la nota aún vale) por
 * separado, notas por revisar y cambios sin atribuir. Al abrir un servicio: módulos, tendencia y notas.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchDocStatus } from '@/api/docs.api';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { coverageTone, formatPct, unattributedCell, unattributedTone } from '@/utils/docs';
import { ServiceDetail } from './ServiceDetail';
import type { DocServiceStatus, DocStatus } from '@/types/api';

const COLUMNS = '1fr 100px 80px 90px 100px 80px 100px 90px';

const TONE_COLOR: Record<'ok' | 'warn' | 'bad', string> = {
  ok: 'var(--cp-success)',
  warn: 'var(--cp-warning)',
  bad: 'var(--cp-error)',
};

interface StatusCardProps {
  environment: string;
  /** Cambia cuando termina una carga: el avance se relee. */
  refreshKey: number;
  /** Servicios donde esta sesión puede escribir en el repo (los únicos donde confirma notas). */
  documentable: ReadonlySet<string>;
  notify: (text: string, severity: 'success' | 'error' | 'warning') => void;
}

export function StatusCard({
  environment,
  refreshKey,
  documentable,
  notify,
}: StatusCardProps): React.ReactElement {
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

  const onChanged = (): void => {
    overview.reload();
    detail.reload();
  };

  return (
    <section className="cp-card" style={{ marginTop: 'var(--cp-sp-5)' }}>
      <div className="cp-card-head">
        <h2 style={{ fontSize: 14 }}>{t('DOCS.STATE_TITLE')}</h2>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          style={{ marginLeft: 'auto' }}
          onClick={onChanged}
        >
          {t('COMMON.RETRY')}
        </button>
      </div>
      <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', padding: '0 16px 8px' }}>
        {t('DOCS.STATE_HINT')}
      </div>
      <div style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)', padding: '0 16px 8px' }}>
        {t('DOCS.STATE_LEGEND')}
      </div>

      <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('DOCS.COL_SERVICE')}</span>
        <span className="cp-num">{t('DOCS.STATE_DOCUMENTED')}</span>
        <span className="cp-num">{t('DOCS.STATE_CURRENT')}</span>
        <span className="cp-num">{t('DOCS.STATE_ANALYSIS')}</span>
        <span className="cp-num">{t('DOCS.STATE_UNVERIFIED')}</span>
        <span className="cp-num">{t('DOCS.STATE_PENDING')}</span>
        <span className="cp-num">{t('DOCS.STATE_UNATTRIBUTED')}</span>
        <span className="cp-num">{t('DOCS.STATE_TOTAL')}</span>
      </div>

      {overview.isLoading ? <TableSkeleton rows={3} columns={COLUMNS} /> : null}
      {!overview.isLoading && overview.error ? (
        <EmptyState compact icon="lock" title={t('DOCS.STATE_ERROR')} body={overview.error.message} />
      ) : null}
      {!overview.isLoading && !overview.error && services.length === 0 ? (
        <EmptyState compact icon="inventory_2" title={t('DOCS.STATE_EMPTY')} />
      ) : null}

      {services.map((row) => {
        const unattributedColor =
          unattributedTone(row.unattributed) === 'warn' ? 'var(--cp-warning)' : undefined;
        return (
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
              {formatPct(row.documented_pct)}
            </span>
            <span className="cp-num" style={{ fontWeight: 600 }}>
              {formatPct(row.current_pct)}
            </span>
            <span className="cp-num" style={{ color: row.pending_analysis ? 'var(--cp-error)' : undefined }}>
              {row.pending_analysis}
            </span>
            <span className="cp-num">{row.unverified}</span>
            <span className="cp-num">{row.pending}</span>
            <span
              className="cp-num"
              style={{ color: unattributedColor }}
              title={row.unattributed.status === 'unknown' ? row.unattributed.message : undefined}
            >
              {unattributedCell(row.unattributed)}
            </span>
            <span className="cp-num">{row.total}</span>
          </div>
        );
      })}

      {selected ? (
        <ServiceDetail
          service={selected}
          environment={environment}
          status={detail.data}
          isLoading={detail.isLoading}
          canConfirm={documentable.has(selected)}
          notify={notify}
          onChanged={onChanged}
        />
      ) : null}
    </section>
  );
}
