/** SMART — catálogo de servicios. Cruza catálogo, grafo y salud. */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { ServicesFilters } from './ServicesFilters';
import { ServicesTable } from './ServicesTable';
import type {
  ServiceFilters,
  ServiceRow,
  ServiceSortKey,
  SortDirection,
} from '@/types/ui';
import { useEnvironment, useHubError, useHubLoading, useHubView, useOpenHealthPanel, useReload, useWindowDays } from '@/stores/hubSelectors';


function compare(a: ServiceRow, b: ServiceRow, key: ServiceSortKey): number {
  if (key === 'name') return a.name.localeCompare(b.name);
  return a[key] - b[key];
}

interface ServicesPageProps {
  onOpenService: (slug: string) => void;
}

export function ServicesPage({ onOpenService }: ServicesPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hubEnvironment = useEnvironment();
  const hubError = useHubError();
  const hubIsLoading = useHubLoading();
  const openHealthPanel = useOpenHealthPanel();
  const reload = useReload();
  const hubWindowDays = useWindowDays();
  const { rows: hubRows } = useHubView();
  const [query, patch] = useRouteQuery();
  const filters: ServiceFilters = { query: query.get('q') || '', team: query.get('team') || '', health: (query.get('health') || '') as ServiceFilters['health'] };
  const setFilters = (next: ServiceFilters): void => patch({ q: next.query, team: next.team, health: next.health });
  const sortKeys: ServiceSortKey[] = ['name', 'endpointCount', 'consumerCount', 'dependencyCount', 'callsInbound'];
  const sortKey = sortKeys.find(key => key === query.get('sort')) || 'consumerCount';
  const sortDirection: SortDirection = query.get('dir') === 'asc' ? 'asc' : 'desc';

  const teams = useMemo<string[]>(
    () => [...new Set(hubRows.map((row) => row.team).filter(Boolean))].sort(),
    [hubRows],
  );

  const visibleRows = useMemo<ServiceRow[]>(() => {
    const needle = filters.query.trim().toLowerCase();
    return hubRows
      .filter((row) => {
        if (needle && !`${row.name} ${row.slug}`.toLowerCase().includes(needle)) return false;
        if (filters.team && row.team !== filters.team) return false;
        if (filters.health && row.health.status !== filters.health) return false;
        return true;
      })
      .sort((a, b) => (sortDirection === 'desc' ? -1 : 1) * compare(a, b, sortKey));
  }, [hubRows, filters, sortKey, sortDirection]);

  const onSort = (key: ServiceSortKey): void => patch({ sort: key, dir: key === sortKey && sortDirection === 'desc' ? 'asc' : 'desc' });

  if (hubError) return <ErrorState error={hubError} onRetry={reload} />;

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px' }}>
      <div className="hub-catalog-heading">
        <div>
          <h1>{t('SERVICES.TITLE')}</h1>
          <div style={{ fontSize: 'var(--cp-fs-body)', color: 'var(--cp-text-secondary)', marginTop: 3 }}>
            {t('SERVICES.SUMMARY', { instrumented: hubRows.length, env: hubEnvironment })}
          </div>
        </div>
        <div className="hub-catalog-actions">
          <ServicesFilters filters={filters} teams={teams} onChange={setFilters} />
        </div>
      </div>

      {(filters.query || filters.team || filters.health) && <button className="cp-btn cp-btn--ghost" type="button" onClick={() => setFilters({ query: '', team: '', health: '' })}>{t('COMMON.CLEAR_FILTERS')}</button>}
      <ServicesTable
        environment={hubEnvironment}
        rows={visibleRows}
        isLoading={hubIsLoading}
        windowDays={hubWindowDays}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={onSort}
        onOpenService={onOpenService}
        onOpenHealth={openHealthPanel}
      />
    </div>
  );
}
