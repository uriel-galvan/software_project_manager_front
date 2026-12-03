import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchGuides } from '@/api/guides.api';
import { fetchSearch } from '@/api/registry.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { Icon } from '@/components/common/Icon';
import { MethodBadge } from '@/components/common/MethodBadge';
import { Modal } from '@/components/common/Modal';
import { ServiceFilter } from '@/components/common/ServiceFilter';
import { ServiceRef } from '@/components/common/ServiceRef';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import type { Environment } from '@/types/api';
import './search.css';

const DEBOUNCE_MS = 250;
const LIMIT = 8;
const COLUMNS = '70px minmax(0,1.2fr) minmax(0,1fr) minmax(72px,130px)';

interface SearchPaletteProps {
  environment: Environment;
  onClose: () => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function SearchPalette({ environment, onClose, onOpenEndpoint, onOpenGuide }: SearchPaletteProps): React.ReactElement {
  const { t } = useTranslation();
  const { rows } = useHub();
  const serviceName = useServiceName();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [service, setService] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  const endpoints = useAsync(async (signal) => {
    if (!debounced) return [];
    return (await fetchSearch(debounced, environment, LIMIT, signal, service || undefined)).results;
  }, [debounced, environment, service]);
  const guides = useAsync((signal) => debounced
    ? fetchGuides({ q: debounced, environment, service: service || undefined, limit: LIMIT }, signal)
    : Promise.resolve([]),
  [debounced, environment, service]);
  const isDebouncing = query.trim() !== debounced;
  const count = (endpoints.data?.length ?? 0) + (guides.data?.length ?? 0);
  const isLoading = isDebouncing || endpoints.isLoading || guides.isLoading;

  return (
    <Modal size="lg" align="top" bare onClose={onClose} initialFocusRef={input}
      ariaLabel={t('SEARCH.TITLE')}
      header={
        <>
          <Icon name="search" size={16} color="var(--cp-text-secondary)" />
          <input ref={input} className="cp-input search-query" type="search" value={query} maxLength={300}
            placeholder={t('SEARCH.PLACEHOLDER')} aria-label={t('SEARCH.PLACEHOLDER')}
            onChange={(event) => setQuery(event.target.value)} />
        </>
      }
      footer={
        <>
          <span className="search-footer" aria-live="polite">
            {query.trim() && !isLoading ? t('SEARCH.RESULTS', { count }) : t('SEARCH.HINT')}
          </span>
          <span className="search-footer search-environment">{t('SEARCH.FOOTER', { env: environment })}</span>
        </>
      }
    >
      <div className="search-filter"><ServiceFilter services={rows} value={service} onChange={setService} /></div>
      <div className="search-results" aria-busy={Boolean(query.trim()) && isLoading}>
        {!query.trim() ? <EmptyState compact icon="search" title={t('SEARCH.HINT')} /> : isDebouncing ? (
          <TableSkeleton columns={COLUMNS} rows={4} />
        ) : (
          <>
            <ResultGroup title={t('SEARCH.ENDPOINTS')} request={endpoints} columns={COLUMNS}
              empty={t('SEARCH.NO_ENDPOINTS')} render={(endpoint) => (
                <button key={endpoint.regd3_index} type="button" className="cp-trow cp-trow--clickable search-result"
                  style={{ gridTemplateColumns: COLUMNS, opacity: endpoint.regd3_retired_at ? 0.55 : 1 }}
                  onClick={() => onOpenEndpoint(endpoint.service, endpoint.regd3_index)}>
                  <MethodBadge method={endpoint.regd3_method} />
                  <span className="cp-code cp-ellipsis">{endpoint.regd3_path_template}</span>
                  <span className="cp-ellipsis">{endpoint.regd3_summary}</span>
                  <ServiceRef slug={endpoint.service} name={serviceName(endpoint.service)} size={13} />
                </button>
              )} />
            <ResultGroup title={t('SEARCH.PUBLISHED_GUIDES')} request={guides} columns="minmax(0,1fr) minmax(72px,130px)"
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
          </>
        )}
      </div>
    </Modal>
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
