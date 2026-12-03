/** SMART — catálogo de servicios. Cruza catálogo, grafo y salud. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { useHub } from '@/features/shell/HubContext';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { canCreateService } from '@/utils/permissions';
import { CreateServiceModal } from './CreateServiceModal';
import { ServicesFilters } from './ServicesFilters';
import { ServicesTable } from './ServicesTable';
import { UninstrumentedTable } from './UninstrumentedTable';
import type {
  ServiceFilters,
  ServiceRow,
  ServiceSortKey,
  SortDirection,
} from '@/types/ui';


function compare(a: ServiceRow, b: ServiceRow, key: ServiceSortKey): number {
  if (key === 'name') return a.name.localeCompare(b.name);
  return a[key] - b[key];
}

interface ServicesPageProps {
  onOpenService: (slug: string) => void;
}

export function ServicesPage({ onOpenService }: ServicesPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const canCreate = canCreateService(hub.me);
  const [query, patch] = useRouteQuery();
  const filters: ServiceFilters = { query: query.get('q') || '', team: query.get('team') || '', health: (query.get('health') || '') as ServiceFilters['health'] };
  const setFilters = (next: ServiceFilters): void => patch({ q: next.query, team: next.team, health: next.health });
  const sortKeys: ServiceSortKey[] = ['name', 'endpointCount', 'consumerCount', 'dependencyCount', 'callsInbound'];
  const sortKey = sortKeys.find(key => key === query.get('sort')) || 'consumerCount';
  const sortDirection: SortDirection = query.get('dir') === 'asc' ? 'asc' : 'desc';
  const [isCreating, setIsCreating] = useState<boolean>(false);

  // Dados de alta pero sin manifest ni tráfico en este entorno: no tienen fila
  // en el catálogo, y sin este acceso un servicio recién creado no se encuentra
  // para emitirle su token.
  const registeredOnly = useMemo(() => {
    const present = new Set(hub.rows.map((row) => row.slug));
    return hub.services.filter((service) => !present.has(service.reg_slug));
  }, [hub.rows, hub.services]);

  const teams = useMemo<string[]>(
    () => [...new Set(hub.rows.map((row) => row.team).filter(Boolean))].sort(),
    [hub.rows],
  );

  const visibleRows = useMemo<ServiceRow[]>(() => {
    const needle = filters.query.trim().toLowerCase();
    return hub.rows
      .filter((row) => {
        if (needle && !`${row.name} ${row.slug}`.toLowerCase().includes(needle)) return false;
        if (filters.team && row.team !== filters.team) return false;
        if (filters.health && row.health.status !== filters.health) return false;
        return true;
      })
      .sort((a, b) => (sortDirection === 'desc' ? -1 : 1) * compare(a, b, sortKey));
  }, [hub.rows, filters, sortKey, sortDirection]);

  const onSort = (key: ServiceSortKey): void => patch({ sort: key, dir: key === sortKey && sortDirection === 'desc' ? 'asc' : 'desc' });

  if (hub.error) return <ErrorState error={hub.error} onRetry={hub.reload} />;

  const hosts = hub.unresolved?.hosts ?? [];

  return (
    <div style={{ flex: 1, padding: '20px var(--cp-sp-5) 48px' }}>
      <div className="hub-catalog-heading">
        <div>
          <h1>{t('SERVICES.TITLE')}</h1>
          <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>
            {t('SERVICES.SUMMARY', {
              instrumented: hub.rows.length,
              uninstrumented: hosts.length,
              env: hub.environment,
            })}
          </div>
        </div>
        <div className="hub-catalog-actions">
          <ServicesFilters filters={filters} teams={teams} onChange={setFilters} />
          {canCreate ? (
            <button
              type="button"
              className="cp-btn cp-btn--primary"
              onClick={() => setIsCreating(true)}
            >
              {t('SERVICES.NEW')}
            </button>
          ) : null}
        </div>
      </div>

      {!hub.isLoading && registeredOnly.length > 0 ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 'var(--cp-sp-2)',
            marginBottom: 'var(--cp-sp-4)',
            fontSize: 12,
            color: 'var(--cp-text-secondary)',
          }}
        >
          <span>{t('SERVICES.REGISTERED_ONLY', { env: hub.environment })}</span>
          {registeredOnly.map((service) => (
            <button
              key={service.reg_slug}
              type="button"
              className="cp-chip cp-code"
              onClick={() => onOpenService(service.reg_slug)}
            >
              {service.reg_slug}
            </button>
          ))}
        </div>
      ) : null}

      {canCreate && isCreating ? (
        <CreateServiceModal
          onClose={() => setIsCreating(false)}
          onCreated={(slug) => {
            setIsCreating(false);
            hub.reload();
            onOpenService(slug);
          }}
        />
      ) : null}

      {(filters.query || filters.team || filters.health) && <button className="cp-btn cp-btn--ghost" type="button" onClick={() => setFilters({ query: '', team: '', health: '' })}>{t('COMMON.CLEAR_FILTERS')}</button>}
      <ServicesTable
        environment={hub.environment}
        rows={visibleRows}
        isLoading={hub.isLoading}
        windowDays={hub.windowDays}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={onSort}
        onOpenService={onOpenService}
        onOpenHealth={hub.openHealthPanel}
      />

      <UninstrumentedTable hosts={hosts} isLoading={hub.isLoading} />
    </div>
  );
}
