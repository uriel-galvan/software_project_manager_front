import { useTranslation } from 'react-i18next';
import { CallVolume } from '@/components/common/CallVolume';
import { EmptyState } from '@/components/common/EmptyState';
import { HealthDot } from '@/components/common/HealthDot';
import { ServiceRef } from '@/components/common/ServiceRef';
import { SortableHeader } from '@/components/common/SortableHeader';
import { Skeleton, TableSkeleton } from '@/components/common/Skeleton';
import { GuideCountsSummary } from '@/features/guides/GuideCountsSummary';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { NO_GUIDES, type ServiceGuideCounts } from '@/utils/guidesIndex';
import type { ServiceRow, ServiceSortKey, SortDirection } from '@/types/ui';

// Sin espacios dentro del `minmax`: el skeleton parte esta cadena por espacios para contar columnas.
const COLUMNS = 'minmax(180px,1fr) 190px 160px 90px 110px 100px 110px 140px';

/** Suma de las columnas más el relleno de la fila: debajo de este ancho la tabla se desplaza en vez de aplastarse. */
const MIN_WIDTH = 1112;

interface ServicesTableProps {
  rows: ServiceRow[];
  isLoading: boolean;
  windowDays: number;
  sortKey: ServiceSortKey;
  sortDirection: SortDirection;
  onSort: (key: ServiceSortKey) => void;
  onOpenService: (slug: string) => void;
  onOpenHealth: (slug: string) => void;
  /** Guías por servicio, de la lista global; `isLoadingGuides` evita mostrar «—» mientras llegan. */
  guideCounts: Map<string, ServiceGuideCounts>;
  isLoadingGuides: boolean;
  onOpenGuides: (slug: string) => void;
}

export function ServicesTable(props: ServicesTableProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();

  return (
    <div className="cp-card" style={{ overflowX: 'auto' }}>
      <div style={{ minWidth: MIN_WIDTH }}>
        <div className="cp-thead" style={{ gridTemplateColumns: COLUMNS }}>
          <SortableHeader
            label={t('SERVICES.COL_SERVICE')}
            sortKey="name"
            activeKey={props.sortKey}
            direction={props.sortDirection}
            onSort={props.onSort}
          />
          <div>{t('SERVICES.COL_GUIDES')}</div>
          <div>{t('SERVICES.COL_TEAM')}</div>
          <SortableHeader
            label={t('SERVICES.COL_ENDPOINTS')}
            sortKey="endpointCount"
            activeKey={props.sortKey}
            direction={props.sortDirection}
            onSort={props.onSort}
            align="right"
          />
          <SortableHeader
            label={t('SERVICES.COL_CONSUMERS')}
            sortKey="consumerCount"
            activeKey={props.sortKey}
            direction={props.sortDirection}
            onSort={props.onSort}
            align="right"
          />
          <SortableHeader
            label={t('SERVICES.COL_DEPENDS_ON')}
            sortKey="dependencyCount"
            activeKey={props.sortKey}
            direction={props.sortDirection}
            onSort={props.onSort}
            align="right"
          />
          <SortableHeader
            label={t('SERVICES.COL_CALLS', { days: props.windowDays })}
            sortKey="callsInbound"
            activeKey={props.sortKey}
            direction={props.sortDirection}
            onSort={props.onSort}
            align="right"
          />
          <div>{t('SERVICES.COL_HEALTH')}</div>
        </div>

        {props.isLoading ? (
          <TableSkeleton columns={COLUMNS} rows={5} />
        ) : props.rows.length === 0 ? (
          <EmptyState compact title={t('COMMON.NO_RESULTS')} />
        ) : (
          props.rows.map((row) => (
            <div
              key={row.slug}
              className="cp-trow cp-trow--clickable"
              style={{ gridTemplateColumns: COLUMNS }}
              onClick={() => props.onOpenService(row.slug)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter') props.onOpenService(row.slug);
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cp-sp-2)', minWidth: 0 }}>
                <ServiceRef slug={row.slug} iconOnly />
                <span style={{ fontWeight: 600, fontSize: 12 }}>{row.name}</span>
                <span
                  className="cp-code cp-ellipsis"
                  style={{ color: 'var(--cp-text-secondary)' }}
                >
                  {row.slug}
                </span>
              </div>
              <div style={{ fontSize: 12, minWidth: 0 }}>
                <GuidesCell
                  counts={props.guideCounts.get(row.slug) ?? NO_GUIDES}
                  isLoading={props.isLoadingGuides}
                  onOpen={() => props.onOpenGuides(row.slug)}
                />
              </div>
              <div className="cp-code cp-ellipsis" style={{ color: 'var(--cp-text-secondary)' }}>
                {row.team || '—'}
              </div>
              <div className="cp-num cp-code">{row.endpointCount}</div>
              <div className="cp-num cp-code" style={{ fontWeight: 600 }}>
                {row.consumerCount}
              </div>
              <div className="cp-num cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                {row.dependencyCount}
              </div>
              <div className="cp-num">
                <CallVolume
                  value={row.callsInbound}
                  sampleRate={row.health.raw?.sample_rate ?? 1}
                />
              </div>
              <div>
                <HealthDot
                  status={row.health.status}
                  label={copy.label(row.health.status)}
                  tooltip={copy.tooltip(row.health, true)}
                  onClick={() => props.onOpenHealth(row.slug)}
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

interface GuidesCellProps {
  counts: ServiceGuideCounts;
  isLoading: boolean;
  onOpen: () => void;
}

/** Conteos compactos que llevan a las guías del servicio; «—» si no tiene (y nada que decir mientras carga). */
function GuidesCell({ counts, isLoading, onOpen }: GuidesCellProps): React.ReactElement {
  const { t } = useTranslation();
  if (isLoading) return <Skeleton width={90} />;
  if (counts.total === 0) {
    return <span style={{ color: 'var(--cp-text-muted)' }}>—</span>;
  }
  return (
    <button
      type="button"
      title={t('SERVICES.GUIDES_LINK_TITLE')}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onKeyDown={(event) => event.stopPropagation()}
      style={{
        border: 0,
        padding: 0,
        background: 'transparent',
        cursor: 'pointer',
        font: 'inherit',
        textAlign: 'left',
        color: 'inherit',
      }}
    >
      <GuideCountsSummary counts={counts} />
    </button>
  );
}
