/** DUMB — grupos de resultados (servicios, endpoints, guías). Los comparten la paleta y Inicio. */
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { MethodBadge } from '@/components/common/MethodBadge';
import { ServiceRef } from '@/components/common/ServiceRef';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useServiceName } from '@/features/shell/HubContext';
import type { AsyncState } from '@/hooks/useAsync';
import type { SearchScope, SearchState } from './useSearch';
import './search.css';

const ENDPOINT_COLUMNS = '70px minmax(0,1.2fr) minmax(0,1fr) minmax(72px,130px)';
const SERVICE_COLUMNS = 'minmax(0,1fr) minmax(72px,130px)';

interface SearchResultGroupsProps {
  search: SearchState;
  scope?: SearchScope;
  onOpenService: (slug: string) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function SearchResultGroups({ search, scope = 'all', onOpenService, onOpenEndpoint, onOpenGuide }: SearchResultGroupsProps): React.ReactElement {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  if (!search.query && !search.isDebouncing) return <EmptyState compact icon="search" title={t('SEARCH.HINT')} />;
  if (search.isDebouncing) return <TableSkeleton columns={ENDPOINT_COLUMNS} rows={4} />;
  const showServices = scope === 'all' || scope === 'services';
  const showEndpoints = scope === 'all' || scope === 'endpoints';
  const showGuides = scope === 'all' || scope === 'guides';
  return (
    <>
      {showServices ? (
        <section aria-label={t('SEARCH.SERVICES')}>
          <h2 className="search-group-title">{t('SEARCH.SERVICES')}</h2>
          {search.services.length ? search.services.map((row) => (
            <button key={row.slug} type="button" className="cp-trow cp-trow--clickable search-result"
              style={{ gridTemplateColumns: SERVICE_COLUMNS }} onClick={() => onOpenService(row.slug)}>
              <ServiceRef slug={row.slug} name={row.name} size={16} />
              <span className="cp-code cp-ellipsis">{row.slug}</span>
            </button>
          )) : <p className="search-group-empty">{t('SEARCH.NO_SERVICES')}</p>}
        </section>
      ) : null}
      {showEndpoints ? (
        <ResultGroup title={t('SEARCH.ENDPOINTS')} request={search.endpoints} columns={ENDPOINT_COLUMNS}
          empty={t('SEARCH.NO_ENDPOINTS')} render={(endpoint) => (
            <button key={endpoint.regd3_index} type="button" className="cp-trow cp-trow--clickable search-result"
              style={{ gridTemplateColumns: ENDPOINT_COLUMNS, opacity: endpoint.regd3_retired_at ? 0.55 : 1 }}
              onClick={() => onOpenEndpoint(endpoint.service, endpoint.regd3_index)}>
              <MethodBadge method={endpoint.regd3_method} />
              <span className="cp-code cp-ellipsis">{endpoint.regd3_path_template}</span>
              <span className="cp-ellipsis">{endpoint.regd3_summary}</span>
              <ServiceRef slug={endpoint.service} name={serviceName(endpoint.service)} size={13} />
            </button>
          )} />
      ) : null}
      {showGuides ? (
        <ResultGroup title={t('SEARCH.PUBLISHED_GUIDES')} request={search.guides} columns={SERVICE_COLUMNS}
          empty={t('SEARCH.NO_GUIDES')} render={(guide) => (
            <button key={guide.id} type="button" className="cp-trow cp-trow--clickable search-result search-guide-result"
              onClick={() => onOpenGuide(guide.service, guide.slug)}>
              <span className="cp-ellipsis">
                {guide.title || guide.slug}
                {guide.status === 'draft' ? <span className="guide-muted"> · {t('GUIDES.STATUS.draft')}</span> : null}
              </span>
              <ServiceRef slug={guide.service} name={serviceName(guide.service)} size={13} />
            </button>
          )} />
      ) : null}
    </>
  );
}

interface ResultGroupProps<T> {
  title: string;
  empty: string;
  columns: string;
  request: AsyncState<T[]>;
  render: (result: T) => React.ReactNode;
}

function ResultGroup<T>({ title, empty, columns, request, render }: ResultGroupProps<T>): React.ReactElement {
  return (
    <section aria-label={title}>
      <h2 className="search-group-title">{title}</h2>
      {request.isLoading ? <TableSkeleton columns={columns} rows={3} /> : request.error ? (
        <ErrorState error={request.error} onRetry={request.reload} />
      ) : request.data?.length ? request.data.map(render) : <p className="search-group-empty">{empty}</p>}
    </section>
  );
}
