import { useMemo } from 'react';
import { useEndpointTraffic } from '@/hooks/useEndpointTraffic';
import { isDocumented } from '@/hooks/useEndpointMarks';
import { groupEndpointsByTag, type EndpointGroup } from '@/utils/endpointGroups';
import type { EndpointSummary } from '@/types/api';
import type { EndpointFilters, EndpointSortKey, SortDirection } from '@/types/ui';

interface EndpointList {
  sorted: EndpointSummary[];
  groups: EndpointGroup[];
  traffic: ReturnType<typeof useEndpointTraffic>;
  methodCounts: Record<string, number>;
  tags: string[];
  undocumentedCount: number;
  deprecatedCount: number;
}

/** Filtra, ordena y agrupa los endpoints de un servicio, y pide su tráfico. */
export function useEndpointList(
  allEndpoints: EndpointSummary[],
  filters: EndpointFilters,
  sortKey: EndpointSortKey,
  sortDirection: SortDirection,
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

  const traffic = useEndpointTraffic(useMemo(() => visible.map((endpoint) => endpoint.regd3_index), [visible]));

  const sorted = useMemo<EndpointSummary[]>(() => {
    const factor = sortDirection === 'desc' ? -1 : 1;
    return [...visible].sort((a, b) => {
      if (sortKey === 'path') return factor * a.regd3_path_template.localeCompare(b.regd3_path_template);
      const statsA = traffic.byEndpoint.get(a.regd3_index);
      const statsB = traffic.byEndpoint.get(b.regd3_index);
      const valueA = sortKey === 'calls' ? (statsA?.calls ?? 0) : (statsA?.consumers ?? 0);
      const valueB = sortKey === 'calls' ? (statsB?.calls ?? 0) : (statsB?.consumers ?? 0);
      return factor * (valueA - valueB);
    });
  }, [visible, sortKey, sortDirection, traffic.byEndpoint]);

  const methodCounts = useMemo<Record<string, number>>(() => {
    const counts: Record<string, number> = {};
    for (const endpoint of allEndpoints) counts[endpoint.regd3_method] = (counts[endpoint.regd3_method] ?? 0) + 1;
    return counts;
  }, [allEndpoints]);

  const tags = useMemo<string[]>(() => [...new Set(allEndpoints.flatMap((endpoint) => endpoint.regd3_tags))].sort(), [allEndpoints]);
  const groups = useMemo(() => groupEndpointsByTag(sorted, filters.tag), [sorted, filters.tag]);
  const undocumentedCount = useMemo(() => allEndpoints.filter((endpoint) => !isDocumented(endpoint)).length, [allEndpoints]);
  const deprecatedCount = useMemo(() => allEndpoints.filter((endpoint) => endpoint.regd3_isdeprecated).length, [allEndpoints]);

  return { sorted, groups, traffic, methodCounts, tags, undocumentedCount, deprecatedCount };
}
