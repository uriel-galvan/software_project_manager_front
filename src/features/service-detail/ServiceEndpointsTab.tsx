/** SMART — pestaña «Endpoints»: filtros, orden y agrupación por tag; el estado vive en la URL. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { EndpointFiltersBar } from './EndpointFiltersBar';
import { EndpointListToolbar } from './EndpointListToolbar';
import { EndpointsTable } from './EndpointsTable';
import { useEndpointList } from './useEndpointList';
import type { EndpointSummary, Environment, HttpMethod } from '@/types/api';
import type { EndpointFilters, EndpointSortKey, SortDirection } from '@/types/ui';

const EMPTY_FILTERS: EndpointFilters = {
  methods: [], query: '', tag: '', onlyDeprecated: false, onlyUndocumented: false, includeRetired: false,
};
const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];
const SORT_KEYS: readonly EndpointSortKey[] = ['path', 'consumers', 'outgoing', 'calls'];

interface ServiceEndpointsTabProps {
  endpoints: EndpointSummary[];
  isLoading: boolean;
  environment: Environment;
  windowDays: number;
  onOpenEndpoint: (id: number) => void;
}

export function ServiceEndpointsTab(props: ServiceEndpointsTabProps): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  const [expandedGroups, setExpandedGroups] = useState<ReadonlySet<string>>(new Set());

  const filters: EndpointFilters = {
    ...EMPTY_FILTERS,
    query: query.get('q') || '',
    tag: query.get('tag') || '',
    methods: (query.get('methods') || '').split(',').filter((value): value is HttpMethod => METHODS.some((method) => method === value)),
    onlyDeprecated: query.get('deprecated') === '1',
    onlyUndocumented: query.get('undocumented') === '1',
    includeRetired: query.get('retired') === '1',
  };
  const setFilters = (next: EndpointFilters): void => patch({
    q: next.query, tag: next.tag, methods: next.methods.join(','),
    deprecated: next.onlyDeprecated ? '1' : undefined,
    undocumented: next.onlyUndocumented ? '1' : undefined,
    retired: next.includeRetired ? '1' : undefined,
  });
  const isGrouped = query.get('view') !== 'list';
  const sortKey: EndpointSortKey = SORT_KEYS.find((key) => key === query.get('sort')) ?? 'consumers';
  const sortDirection: SortDirection = query.get('dir') === 'asc' ? 'asc' : 'desc';
  const hasFilters = filters.methods.length > 0 || Boolean(filters.query) || Boolean(filters.tag)
    || filters.onlyDeprecated || filters.onlyUndocumented || filters.includeRetired;

  const list = useEndpointList(props.endpoints, filters, sortKey, sortDirection, isGrouped, expandedGroups);

  return (
    <div className="svc-body">
      <EndpointFiltersBar
        filters={filters}
        methodCounts={list.methodCounts}
        tags={list.tags}
        sortKey={sortKey}
        onSortChange={(key) => patch({ sort: key, dir: key === 'path' ? 'asc' : 'desc' })}
        onChange={setFilters}
      />
      <EndpointListToolbar
        visibleCount={list.sorted.length}
        totalCount={props.endpoints.length}
        undocumentedCount={list.undocumentedCount}
        hasFilters={hasFilters}
        isGrouped={isGrouped}
        canCollapse={!list.showAllGroups}
        onClearFilters={() => setFilters(EMPTY_FILTERS)}
        onToggleGrouping={() => patch({ view: isGrouped ? 'list' : undefined })}
        onExpandAll={() => setExpandedGroups(new Set(list.groups.map((group) => group.key)))}
        onCollapseAll={() => setExpandedGroups(new Set())}
      />
      <EndpointsTable
        environment={props.environment}
        endpoints={list.sorted}
        traffic={list.traffic.byEndpoint}
        isLoading={props.isLoading}
        isTrafficLoading={list.traffic.isLoading}
        windowDays={props.windowDays}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSort={(key) => patch({ sort: key, dir: key === sortKey && sortDirection === 'desc' ? 'asc' : 'desc' })}
        failedIds={list.traffic.failedIds}
        onRetryTraffic={list.traffic.retry}
        onOpenEndpoint={props.onOpenEndpoint}
        groups={isGrouped ? list.groups : undefined}
        openGroups={list.openGroups}
        onToggleGroup={(key) => setExpandedGroups((current) => {
          const next = new Set(current);
          if (!next.delete(key)) next.add(key);
          return next;
        })}
        emptyHint={t(filters.includeRetired ? 'ENDPOINTS.NONE_MATCH_HINT_RETIRED' : 'ENDPOINTS.NONE_MATCH_HINT')}
      />
    </div>
  );
}
