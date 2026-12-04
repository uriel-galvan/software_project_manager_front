/** El detalle de la bitácora del MCP con «Ver más» acumulativo; cambiar un filtro reinicia la lista. */
import { useCallback, useMemo, useRef, useState } from 'react';
import { fetchMcpActivity } from '@/api/mcpAdmin.api';
import { useAsync } from '@/hooks/useAsync';
import { useMutation } from '@/hooks/useMutation';
import { ACTIVITY_PAGE_SIZE, appendActivity } from '@/utils/mcpAdmin';
import type { ApiError } from '@/api/client';
import type { McpActivityEntry, McpActivityFilters, McpActivityPage } from '@/types/mcpAdmin';

interface Accumulated {
  /** La primera página de la que sale: si cambia el filtro, lo acumulado ya no vale. */
  source: McpActivityPage;
  entries: McpActivityEntry[];
  nextOffset: number | null;
}

export interface McpActivityFeed {
  entries: McpActivityEntry[] | null;
  hasMore: boolean;
  isLoading: boolean;
  error: ApiError | null;
  isLoadingMore: boolean;
  moreError: ApiError | null;
  loadMore: () => void;
  reload: () => void;
}

export function useMcpActivityFeed(filters: McpActivityFilters): McpActivityFeed {
  const { person, tool, service, outcome, access, actor_kind: actorKind, unlisted, days } = filters;
  const first = useAsync<McpActivityPage>(
    (signal) => fetchMcpActivity({ ...filters, limit: ACTIVITY_PAGE_SIZE, offset: 0 }, signal),
    [person, tool, service, outcome, access, actorKind, unlisted, days],
  );
  const [more, setMore] = useState<Accumulated | null>(null);
  const request = useMutation((offset: number) =>
    fetchMcpActivity({ ...filters, limit: ACTIVITY_PAGE_SIZE, offset }),
  );
  const latestSource = useRef<McpActivityPage | null>(null);
  latestSource.current = first.data;

  const base = useMemo<Accumulated | null>(
    () => (first.data ? { source: first.data, entries: first.data.activity, nextOffset: first.data.next_offset } : null),
    [first.data],
  );
  const current = first.data && more?.source === first.data ? more : base;

  const loadMore = useCallback((): void => {
    const source = first.data;
    const cursor = current?.nextOffset;
    if (!source || cursor === null || cursor === undefined) return;
    void request.run(cursor).then((page) => {
      // Si mientras tanto cambió el filtro, esta página es de otra lista.
      if (!page || latestSource.current !== source) return;
      setMore((previous) => {
        const entries = previous?.source === source ? previous.entries : source.activity;
        return { source, entries: appendActivity(entries, page), nextOffset: page.next_offset };
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first.data, current?.nextOffset, request.run]);

  return {
    entries: current?.entries ?? null,
    hasMore: current?.nextOffset !== null && current?.nextOffset !== undefined,
    isLoading: first.isLoading,
    error: first.error,
    isLoadingMore: request.isRunning,
    moreError: request.error,
    loadMore,
    reload: first.reload,
  };
}
