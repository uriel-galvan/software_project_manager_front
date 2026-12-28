/** SMART — ficha de servicio: catálogo de endpoints y dependencias gruesas. */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchService, fetchServiceEndpoints } from '@/api/registry.api';
import { ErrorState } from '@/components/common/ErrorState';
import { CodeGraphTab } from '@/features/code-graph/CodeGraphTab';
import { FrontCallsTab } from '@/features/front-calls/FrontCallsTab';
import { FrontConsumersPanel } from '@/features/front-calls/FrontConsumersPanel';
import { TableSkeleton } from '@/components/common/Skeleton';
import { ServiceGuides } from '@/features/guides/ServiceGuides';
import { HealthBanner } from '@/features/health/HealthBanner';
import { NotesPage } from '@/features/notes/NotesPage';
import { ServiceAdminTab } from '@/features/service-admin/ServiceAdminTab';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { neighboursOf } from '@/utils/graph';
import { canCreateService, canManageService } from '@/utils/permissions';
import { exactNumber } from '@/utils/format';
import { EndpointFiltersBar } from './EndpointFiltersBar';
import { EndpointListToolbar } from './EndpointListToolbar';
import { EndpointsTable } from './EndpointsTable';
import { ServiceDependencies } from './ServiceDependencies';
import { ServiceFrontendCard } from './ServiceFrontendCard';
import { ServiceHeader, type ServiceTab } from './ServiceHeader';
import { ServiceSystemCard } from './ServiceSystemCard';
import { ServiceSummary } from './ServiceSummary';
import { useEndpointList } from './useEndpointList';
import type { EndpointSummary, ServiceDetail } from '@/types/api';
import type { EndpointFilters, EndpointSortKey, SortDirection } from '@/types/ui';

const EMPTY_FILTERS: EndpointFilters = {
  methods: [],
  query: '',
  tag: '',
  onlyDeprecated: false,
  onlyUndocumented: false,
  includeRetired: false,
};

interface ServiceDetailPageProps {
  slug: string;
  showGuides: boolean;
  technicalOnly?: boolean;
  onChangeGuidesTab: (show: boolean, tab?: string) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenService: (slug: string) => void;
  /** Entrada al modelo de datos del servicio (pestaña «Datos»). */
  onOpenData?: (slug: string) => void;
}

interface ServiceBundle {
  service: ServiceDetail;
  endpoints: EndpointSummary[];
}

export function ServiceDetailPage(props: ServiceDetailPageProps): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const copy = useHealthCopy();
  const serviceName = useServiceName();

  const [query, patch] = useRouteQuery();
  const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(new Set());
  const isGrouped = query.get('view') !== 'list';
  const requestedTab = query.get('tab');
  const selectedTab: ServiceTab = requestedTab === 'dependencies' || requestedTab === 'calls' || requestedTab === 'code' || requestedTab === 'admin' || (requestedTab === 'notes' && !props.technicalOnly) ? requestedTab : 'endpoints';
  const canManage = canManageService(hub.me, props.slug);
  const requested: ServiceTab = props.showGuides ? 'guides' : selectedTab === 'admin' && !canManage ? 'endpoints' : selectedTab;
  const onTabChange = (next: ServiceTab): void => {
    if (!props.technicalOnly || next === 'guides' || props.showGuides) props.onChangeGuidesTab(next === 'guides', next);
    // En un frontend la pestaña por omisión es «Llamadas»: volver a «Endpoints» tiene que quedar explícito.
    else patch({ tab: next === 'endpoints' && !bundle.data?.service.is_frontend ? undefined : next });
  };
  const filters: EndpointFilters = {
    ...EMPTY_FILTERS, query: query.get('q') || '', tag: query.get('tag') || '',
    methods: (query.get('methods') || '').split(',').filter((method): method is EndpointFilters['methods'][number] => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].includes(method)),
    onlyDeprecated: query.get('deprecated') === '1', onlyUndocumented: query.get('undocumented') === '1', includeRetired: query.get('retired') === '1',
  };
  const setFilters = (next: EndpointFilters): void => patch({ q: next.query, tag: next.tag, methods: next.methods.join(','), deprecated: next.onlyDeprecated ? '1' : undefined, undocumented: next.onlyUndocumented ? '1' : undefined, retired: next.includeRetired ? '1' : undefined });
  const SORT_KEYS: readonly EndpointSortKey[] = ['path', 'consumers', 'outgoing', 'calls'];
  const sortKey: EndpointSortKey = SORT_KEYS.find((key) => key === query.get('sort')) ?? 'consumers';
  const sortDirection: SortDirection = query.get('dir') === 'asc' ? 'asc' : 'desc';

  const bundle = useAsync<ServiceBundle>(
    async (signal) => {
      const [service, endpoints] = await Promise.all([
        fetchService(props.slug, signal),
        fetchServiceEndpoints(props.slug, hub.environment, filters.includeRetired, signal),
      ]);
      return { service, endpoints };
    },
    [props.slug, hub.environment, filters.includeRetired],
  );

  const allEndpoints = bundle.data?.endpoints ?? [];
  const health = hub.healthOf(props.slug);

  const { sorted, groups, traffic, showAllGroups, openGroups, methodCounts, tags, undocumentedCount, deprecatedCount } = useEndpointList(allEndpoints, filters, sortKey, sortDirection, isGrouped, expandedGroups);

  const neighbours = useMemo(
    () => neighboursOf(hub.graph, props.slug),
    [hub.graph, props.slug],
  );

  const onSort = (key: EndpointSortKey): void => patch({ sort: key, dir: key === sortKey && sortDirection === 'desc' ? 'asc' : 'desc' });

  if (bundle.error) return <ErrorState error={bundle.error} onRetry={bundle.reload} />;
  if (!bundle.data) {
    return (
      <div style={{ padding: 'var(--cp-sp-5)' }}>
        <div className="cp-card">
          <TableSkeleton columns="1fr 1fr 1fr" rows={6} />
        </div>
      </div>
    );
  }

  const service = bundle.data.service;
  const displayName = service.reg_name || service.reg_slug;
  // Un frontend no tiene endpoints propios: abre en «Llamadas»; un backend no tiene esa pestaña.
  const tab: ServiceTab = service.is_frontend
    ? (requested === 'endpoints' && !requestedTab ? 'calls' : requested)
    : (requested === 'calls' ? 'endpoints' : requested);
  const hasFilters =
    filters.methods.length > 0 ||
    Boolean(filters.query) ||
    Boolean(filters.tag) ||
    filters.onlyDeprecated ||
    filters.onlyUndocumented ||
    filters.includeRetired;

  return (
    <div style={{ flex: 1, paddingBottom: 48 }}>
      <ServiceHeader
        service={service}
        environment={hub.environment}
        health={health}
        endpointCount={allEndpoints.length}
        activeTab={tab}
        technicalOnly={props.technicalOnly}
        canManage={canManage}
        onTabChange={onTabChange}
        onOpenData={props.onOpenData ? () => props.onOpenData?.(props.slug) : undefined}
        onOpenHealth={() => hub.openHealthPanel(props.slug)}
      />

      {health.status === 'ok' ? null : (
        <div style={{ margin: 'var(--cp-sp-4) var(--cp-sp-5) 0' }}>
          <HealthBanner
            status={health.status}
            title={copy.warningTitle(health, displayName)}
            detail={serviceWarningDetail()}
            actionLabel={t('HEALTH.WARN_ACTION', { slug: props.slug })}
            onAction={() => hub.openHealthPanel(props.slug)}
          />
        </div>
      )}

      {props.technicalOnly ? null : (
        <>
          <ServiceSystemCard service={service} onOpenService={props.onOpenService} onChanged={bundle.reload} />
          <div className="service-frontend-slot">
            <ServiceFrontendCard service={props.slug} onOpenService={props.onOpenService} readOnly />
          </div>
        </>
      )}

      {tab === 'endpoints' ? (
        <div style={{ padding: 'var(--cp-sp-4) var(--cp-sp-5) 0' }}>
          <ServiceSummary
            endpointCount={allEndpoints.length}
            undocumentedCount={undocumentedCount}
            deprecatedCount={deprecatedCount}
            consumerCount={neighbours.incoming.length}
            dependencyCount={neighbours.outgoing.length}
            onShowUndocumented={() => setFilters({ ...filters, onlyUndocumented: true })}
            onOpenDependencies={() => onTabChange('dependencies')}
          />

          <EndpointFiltersBar
            filters={filters}
            methodCounts={methodCounts}
            tags={tags}
            onChange={setFilters}
          />
          <EndpointListToolbar
            visibleCount={sorted.length}
            totalCount={allEndpoints.length}
            sortKey={sortKey}
            hasFilters={hasFilters}
            isGrouped={isGrouped}
            canCollapse={!showAllGroups}
            onClearFilters={() => setFilters(EMPTY_FILTERS)}
            onToggleGrouping={() => patch({ view: isGrouped ? 'list' : undefined })}
            onExpandAll={() => setExpandedGroups(new Set(groups.map((group) => group.key)))}
            onCollapseAll={() => setExpandedGroups(new Set())}
          />
          <EndpointsTable
            environment={hub.environment}
            endpoints={sorted}
            traffic={traffic.byEndpoint}
            isLoading={bundle.isLoading}
            isTrafficLoading={traffic.isLoading}
            windowDays={hub.windowDays}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={onSort}
            failedIds={traffic.failedIds}
            onRetryTraffic={traffic.retry}
            onOpenEndpoint={(id) => props.onOpenEndpoint(props.slug, id)}
            groups={isGrouped ? groups : undefined}
            openGroups={openGroups}
            onToggleGroup={(key) => setExpandedGroups((current) => {
              const next = new Set(current);
              if (!next.delete(key)) next.add(key);
              return next;
            })}
            emptyHint={t(
              filters.includeRetired
                ? 'ENDPOINTS.NONE_MATCH_HINT_RETIRED'
                : 'ENDPOINTS.NONE_MATCH_HINT',
            )}
          />
        </div>
      ) : tab === 'calls' ? (
        <FrontCallsTab slug={props.slug} onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService} />
      ) : tab === 'code' ? (
        <CodeGraphTab slug={props.slug} />
      ) : tab === 'guides' ? (
        <ServiceGuides service={props.slug} env={hub.environment} system={service.system} />
      ) : tab === 'notes' ? (
        <div style={{ padding: 'var(--cp-sp-4) var(--cp-sp-5) 0' }}>
          <NotesPage env={hub.environment} initialService={props.slug} isServiceLocked />
        </div>
      ) : tab === 'admin' ? (
        <ServiceAdminTab
          service={service}
          onOpenService={props.onOpenService}
          canEditRepository={canCreateService(hub.me)}
          onServiceChanged={() => {
            bundle.reload();
            // El catálogo compartido también muestra nombre y equipo.
            hub.reload();
          }}
        />
      ) : (
        <>
          <ServiceDependencies
            slug={props.slug}
            incoming={neighbours.incoming}
            outgoing={neighbours.outgoing}
            serviceName={serviceName}
            onOpenService={props.onOpenService}
          />
          {service.is_frontend ? null : (
            <div style={{ padding: '0 var(--cp-sp-5)' }}>
              <FrontConsumersPanel slug={props.slug} onOpenEndpoint={props.onOpenEndpoint} onOpenService={props.onOpenService} />
            </div>
          )}
        </>
      )}
    </div>
  );

  function serviceWarningDetail(): string {
    if (health.status === 'no_data') {
      return t('SERVICE.WARN_NO_DATA', { env: hub.environment });
    }
    if (health.status === 'no_reporting') {
      return t('SERVICE.WARN_NO_REPORTING', {
        name: displayName,
        last: copy.relative(health.raw?.last_batch_at),
      });
    }
    if ((health.raw?.dropped_24h ?? 0) > 0) {
      return t('SERVICE.WARN_DROPPED', {
        dropped: exactNumber(health.raw?.dropped_24h ?? 0),
      });
    }
    return t('SERVICE.WARN_SAMPLING', {
      rate: copy.samplePercent(health.raw),
      env: hub.environment,
    });
  }
}
