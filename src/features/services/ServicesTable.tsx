import { useTranslation } from 'react-i18next';
import { CallVolume } from '@/components/common/CallVolume';
import { EmptyState } from '@/components/common/EmptyState';
import { HealthDot } from '@/components/common/HealthDot';
import { ServiceRef } from '@/components/common/ServiceRef';
import { SortableHeader } from '@/components/common/SortableHeader';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { ServiceRow, ServiceSortKey, SortDirection } from '@/types/ui';

interface ServicesTableProps {
  rows: ServiceRow[];
  isLoading: boolean;
  windowDays: number;
  environment: Environment;
  sortKey: ServiceSortKey;
  sortDirection: SortDirection;
  onSort: (key: ServiceSortKey) => void;
  onOpenService: (slug: string) => void;
  onOpenHealth: (slug: string) => void;
}

export function ServicesTable(props: ServicesTableProps): React.ReactElement {
  const { t } = useTranslation();
  const copy = useHealthCopy();
  const columns: Array<{ key: ServiceSortKey; label: string }> = [
    { key: 'name', label: t('SERVICES.COL_SERVICE') },
    { key: 'endpointCount', label: t('SERVICES.COL_ENDPOINTS') },
    { key: 'consumerCount', label: t('SERVICES.COL_CONSUMERS') },
    { key: 'dependencyCount', label: t('SERVICES.COL_DEPENDS_ON') },
    {
      key: 'callsInbound',
      label: t('SERVICES.COL_CALLS', { days: props.windowDays }),
    },
  ];
  const header = (column: (typeof columns)[number]): React.ReactElement => (
    <th
      scope="col"
      key={column.key}
      aria-sort={
        props.sortKey === column.key
          ? props.sortDirection === 'asc'
            ? 'ascending'
            : 'descending'
          : 'none'
      }
      className={column.key === 'name' ? undefined : 'cp-num'}
    >
      <SortableHeader
        label={column.label}
        sortKey={column.key}
        activeKey={props.sortKey}
        direction={props.sortDirection}
        onSort={props.onSort}
        align={column.key === 'name' ? 'left' : 'right'}
      />
    </th>
  );
  if (props.isLoading)
    return (
      <div className="cp-card" aria-busy="true">
        <TableSkeleton columns="1fr 1fr 1fr" rows={5} />
      </div>
    );
  return (
    <div className="cp-card hub-table-scroll">
      <table className="hub-data-table">
        <caption className="hub-sr-only">{t('SERVICES.TITLE')}</caption>
        <thead>
          <tr>
            {header(columns[0])}
            <th scope="col">{t('SERVICES.COL_TEAM')}</th>
            {columns.slice(1).map(header)}
            <th scope="col" className="cp-center">
              {t('SERVICES.COL_HEALTH')}
            </th>
          </tr>
        </thead>
        <tbody>
          {props.rows.map((row) => (
            <tr key={row.slug}>
              <td className="hub-name">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ServiceRef slug={row.slug} iconOnly />
                  <a
                    href={`#${routeToHash({ screen: 'service', env: props.environment, slug: row.slug })}`}
                    onClick={(event) => {
                      if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
                        event.preventDefault();
                        props.onOpenService(row.slug);
                      }
                    }}
                  >
                    {row.name}
                  </a>
                </div>
                {row.name !== row.slug && (
                  <span className="hub-table-meta cp-code">{row.slug}</span>
                )}
              </td>
              <td className={row.team ? undefined : 'hub-muted'}>{row.team || t('UX.TEAM_UNASSIGNED')}</td>
              <td className="cp-num">{row.endpointCount}</td>
              <td className="cp-num">{row.consumerCount}</td>
              <td className="cp-num">{row.dependencyCount}</td>
              <td className="cp-num">
                <CallVolume
                  value={row.callsInbound}
                  sampleRate={row.health.raw?.sample_rate ?? 1}
                />
              </td>
              <td className="cp-center">
                <HealthDot
                  status={row.health.status}
                  label={copy.label(row.health.status)}
                  tooltip={copy.tooltip(row.health, true)}
                  onClick={() => props.onOpenHealth(row.slug)}
                />
              </td>
            </tr>
          ))}
          {props.rows.length === 0 && (
            <tr>
              <td colSpan={7}>
                <EmptyState compact title={t('COMMON.NO_RESULTS')} />
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
