import { useMemo } from 'react';
import { useEndpointTraffic } from '@/hooks/useEndpointTraffic';
import { isDocumented } from '@/hooks/useEndpointMarks';
import { groupEndpoints, type EndpointGroup } from '@/utils/endpointGroups';
import type { EndpointSummary } from '@/types/api';
import type { EndpointFilters, EndpointSortKey, SortDirection } from '@/types/ui';

type TrafficSortKey = Exclude<EndpointSortKey, 'path'>;
const TRAFFIC_KEYS: readonly TrafficSortKey[] = ['consumers', 'outgoing', 'calls'];

interface EndpointList {
  sorted: EndpointSummary[];
  groups: EndpointGroup[];
  traffic: ReturnType<typeof useEndpointTraffic>;
  /** Con filtros, vista plana o un solo grupo no hay nada que plegar: todo se muestra abierto. */
  showAllGroups: boolean;
  openGroups: ReadonlySet<string>;
  methodCounts: Record<string, number>;
  tags: string[];
  undocumentedCount: number;
  deprecatedCount: number;
}

/**
 * Filtra, ordena y agrupa los endpoints de un servicio, y pide su tráfico solo de lo que se ve:
 * los endpoints de un grupo plegado no se piden hasta que se abre (carga perezosa).
 */
export function useEndpointList(
  allEndpoints: EndpointSummary[],
  filters: EndpointFilters,
  sortKey: EndpointSortKey,
  sortDirection: SortDirection,
  isGrouped: boolean,
  expandedGroups: ReadonlySet<string>,
): EndpointList {
  const visible = useMemo<EndpointSummary[]>(() => {
    const needle = filters.query.trim().toLowerCase();
    return allEndpoints.filter((endpoint) => {
      if (filters.onlyDeprecated && !endpoint.regd3_isdeprecated) return false;
      if (filters.onlyUndocumented && isDocumented(endpoint)) return false;
      if (filters.methods.length && !filters.methods.includes(endpoint.regd3_method)) return false;
      if (filters.tag && !endpoint.regd3_tags.includes(filters.tag)) return false;
      return !needle || `${endpoint.regd3_path_template} ${endpoint.regd3_summary}`.toLowerCase().includes(needle);
    });
  }, [allEndpoints, filters]);

  const hasFilters = filters.methods.length > 0 || Boolean(filters.query) || Boolean(filters.tag)
    || filters.onlyDeprecated || filters.onlyUndocumented || filters.includeRetired;
  const visibleGroups = useMemo(() => groupEndpoints(visible, filters.tag), [visible, filters.tag]);
  const showAllGroups = !isGrouped || hasFilters || visibleGroups.length <= 1;
  const openGroups = useMemo<ReadonlySet<string>>(
    () => (showAllGroups ? new Set(visibleGroups.map((group) => group.key)) : expandedGroups),
    [showAllGroups, visibleGroups, expandedGroups],
  );

  const trafficIds = useMemo<number[]>(
    () => visibleGroups.filter((group) => openGroups.has(group.key)).flatMap((group) => group.endpoints.map((endpoint) => endpoint.regd3_index)),
    [visibleGroups, openGroups],
  );
  const traffic = useEndpointTraffic(trafficIds);

  const sorted = useMemo<EndpointSummary[]>(() => {
    const factor = sortDirection === 'desc' ? -1 : 1;
    return [...visible].sort((a, b) => {
      if (sortKey === 'path') return factor * a.regd3_path_template.localeCompare(b.regd3_path_template);
      const statsA = traffic.byEndpoint.get(a.regd3_index);
      const statsB = traffic.byEndpoint.get(b.regd3_index);
      // En un empate (lo normal: casi todo vale 0) desempatan las otras columnas de tráfico, para que
      // un servicio que solo llama a otros no entierre sus pocos endpoints con dependencias.
      const keys = [sortKey, ...TRAFFIC_KEYS.filter((key) => key !== sortKey)];
      for (const key of keys) {
        const diff = (statsA?.[key] ?? 0) - (statsB?.[key] ?? 0);
        if (diff !== 0) return factor * diff;
      }
      return 0;
    });
  }, [visible, sortKey, sortDirection, traffic.byEndpoint]);

  const methodCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const endpoint of allEndpoints) counts[endpoint.regd3_method] = (counts[endpoint.regd3_method] ?? 0) + 1;
    return counts;
  }, [allEndpoints]);

  const tags = useMemo<string[]>(() => [...new Set(allEndpoints.flatMap((endpoint) => endpoint.regd3_tags))].sort(), [allEndpoints]);
  const groups = useMemo(() => groupEndpoints(sorted, filters.tag), [sorted, filters.tag]);
  const undocumentedCount = useMemo(() => allEndpoints.filter((endpoint) => !isDocumented(endpoint)).length, [allEndpoints]);
  const deprecatedCount = useMemo(() => allEndpoints.filter((endpoint) => endpoint.regd3_isdeprecated).length, [allEndpoints]);

  return { sorted, groups, traffic, showAllGroups, openGroups, methodCounts, tags, undocumentedCount, deprecatedCount };
}
