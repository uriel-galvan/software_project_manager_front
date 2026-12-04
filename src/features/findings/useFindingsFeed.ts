/**
 * La lista de hallazgos con «Ver más» acumulativo. Cambiar un filtro vuelve a pedir la primera página;
 * un cambio de estado se aplica a la fila y a los conteos sin recargar.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import { fetchFindings } from '@/api/findings.api';
import { useAsync } from '@/hooks/useAsync';
import { useMutation } from '@/hooks/useMutation';
import { appendPage, applyStatusChange, findingsQuery, viewFromPage } from '@/utils/findings';
import type { ApiError } from '@/api/client';
import type { Finding, FindingsFilters, FindingsPage, FindingsView } from '@/types/findings';

interface LocalView {
  /** La primera página de la que sale: si cambia (filtro nuevo, recarga), lo local ya no vale. */
  source: FindingsPage;
  view: FindingsView;
}

export interface FindingsFeed {
  view: FindingsView | null;
  isLoading: boolean;
  error: ApiError | null;
  isLoadingMore: boolean;
  moreError: ApiError | null;
  loadMore: () => void;
  /** Aplica el hallazgo que devolvió el PATCH. */
  applyUpdate: (updated: Finding) => void;
  reload: () => void;
}

export function useFindingsFeed(filters: FindingsFilters): FindingsFeed {
  const { service, origin, kind, q, status } = filters;
  const first = useAsync<FindingsPage>(
    (signal) => fetchFindings(findingsQuery(filters, 0), signal),
    [service, origin, kind, q, status],
  );
  const [local, setLocal] = useState<LocalView | null>(null);
  const more = useMutation((offset: number) => fetchFindings(findingsQuery(filters, offset)));
  const latestSource = useRef<FindingsPage | null>(null);
  latestSource.current = first.data;

  const base = useMemo<FindingsView | null>(() => (first.data ? viewFromPage(first.data) : null), [first.data]);
  const view = first.data && local?.source === first.data ? local.view : base;

  const loadMore = useCallback((): void => {
    const source = first.data;
    const cursor = view?.nextOffset;
    if (!source || cursor === null || cursor === undefined) return;
    void more.run(cursor).then((page) => {
      // Si mientras tanto cambió el filtro, esta página es de otra lista.
      if (!page || latestSource.current !== source) return;
      setLocal((previous) => {
        const current = previous?.source === source ? previous.view : viewFromPage(source);
        return { source, view: appendPage(current, page) };
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first.data, view?.nextOffset, more.run]);

  const applyUpdate = useCallback(
    (updated: Finding): void => {
      const source = first.data;
      if (!source) return;
      setLocal((previous) => {
        const current = previous?.source === source ? previous.view : viewFromPage(source);
        return { source, view: applyStatusChange(current, updated, status) };
      });
    },
    [first.data, status],
  );

  return {
    view,
    isLoading: first.isLoading,
    error: first.error,
    isLoadingMore: more.isRunning,
    moreError: more.error,
    loadMore,
    applyUpdate,
    reload: first.reload,
  };
}
