/**
 * SMART — pestaña «Llamadas» de un frontend: qué endpoints de qué backends llama su código, por módulo del
 * front, y de qué módulo del backend es cada uno (análisis estático de `docpipe check`, sin IA). El módulo
 * elegido y el filtro viven en la URL (`?unit=`, `?calls=`).
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchFrontCalls } from '@/api/frontcalls.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { backendModuleUsage, filterCalls, type CallFilter } from '@/utils/frontCalls';
import { BackendModulesTable } from './BackendModulesTable';
import { FrontCallList } from './FrontCallList';
import { FrontCallsSummary } from './FrontCallsSummary';
import { FrontRoutes } from './FrontRoutes';
import { FrontUnitsTable } from './FrontUnitsTable';
import './front-calls.css';
import { useEnvironment } from '@/stores/hubSelectors';

const FILTERS: readonly CallFilter[] = ['all', 'matched', 'unmatched', 'unresolved', 'not_in_catalog'];

interface FrontCallsTabProps {
  slug: string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (service: string) => void;
}

export function FrontCallsTab({ slug, onOpenEndpoint, onOpenService }: FrontCallsTabProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const [query, patch] = useRouteQuery();
  const includeRetired = query.get('retired') === '1';
  const doc = useAsync((signal) => fetchFrontCalls(slug, environment, includeRetired, signal),
    [slug, environment, includeRetired]);

  const data = doc.data;
  const selected = data?.units.find((unit) => unit.unit === query.get('unit')) ?? null;
  const filter: CallFilter = FILTERS.find((f) => f === query.get('calls')) ?? 'all';
  const usage = useMemo(() => {
    if (!data) return [];
    return backendModuleUsage(selected ? data.matrix.filter((c) => c.front_unit === selected.unit) : data.matrix);
  }, [data, selected]);
  const calls = useMemo(() => (data ? filterCalls(data.calls, selected?.unit ?? null, filter) : []),
    [data, selected, filter]);

  if (doc.error) return <div className="fc-page"><ErrorState error={doc.error} onRetry={doc.reload} /></div>;
  if (!data) {
    return (
      <div className="fc-page" role="status" aria-label={t('FRONTCALLS.LOADING')}>
        <div className="cp-card"><TableSkeleton columns="2fr 1fr 1fr 2fr" rows={8} /></div>
      </div>
    );
  }
  if (!data.available) {
    return (
      <div className="fc-page">
        <div className="cp-card">
          <EmptyState icon="travel_explore" title={t('FRONTCALLS.EMPTY_TITLE')} body={t('FRONTCALLS.EMPTY_BODY')} />
        </div>
      </div>
    );
  }

  const selectUnit = (unit: string | undefined): void => patch({ unit });

  return (
    <div className="fc-page" data-testid="front-calls">
      <FrontCallsSummary doc={data} />
      <FrontUnitsTable
        units={data.units}
        roots={data.roots}
        selected={selected?.unit ?? null}
        onSelect={(unit) => selectUnit(unit === selected?.unit ? undefined : unit)}
        onOpenService={onOpenService}
      />
      <BackendModulesTable
        usage={usage}
        roots={data.roots}
        scope={selected ? selected.label : null}
        onSelectUnit={selectUnit}
        onClearScope={() => selectUnit(undefined)}
      />
      <FrontCallList
        calls={calls}
        roots={data.roots}
        filter={filter}
        filters={FILTERS}
        scope={selected ? selected.label : null}
        includeRetired={includeRetired}
        onFilter={(next) => patch({ calls: next === 'all' ? undefined : next })}
        onToggleRetired={(value) => patch({ retired: value ? '1' : undefined })}
        onOpenEndpoint={onOpenEndpoint}
      />
      <FrontRoutes routes={data.routes} roots={data.roots} onSelectUnit={selectUnit} />
    </div>
  );
}
