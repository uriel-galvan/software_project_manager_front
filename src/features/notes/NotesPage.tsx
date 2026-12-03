/** SMART — todas las notas de la base de conocimiento, por servicio y por tipo. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchNotes } from '@/api/notes.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ServiceFilter } from '@/components/common/ServiceFilter';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub, useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { filterTechnicalNotes, notesOmittedByTruncation } from '@/utils/noteFilters';
import type { Environment } from '@/types/api';
import './notes.css';

interface NotesPageProps {
  env: Environment;
  /** Servicio con el que abre el filtro (desde la ficha de documentación). */
  initialService?: string;
  initialType?: string;
  onServiceChange?: (service: string) => void;
  /** Dentro de la ficha de un servicio la lista ya está acotada: no se ofrece cambiar de servicio. */
  isServiceLocked?: boolean;
}

export function NotesPage({ env, initialService = '', initialType = '', onServiceChange, isServiceLocked = false }: NotesPageProps): React.ReactElement {
  const { t } = useTranslation();
  const { services } = useHub();
  const serviceName = useServiceName();
  const [params, patch] = useRouteQuery();
  const service = initialService;
  const type = params.get('type') === 'all' ? '' : params.get('type') ?? initialType;
  const query = params.get('q') || '';
  const [limit, setLimit] = useState(50);
  const request = useAsync((signal) => fetchNotes({ service: service || undefined }, signal), [service]);

  const data = request.data;
  const filtered = filterTechnicalNotes(data?.notes ?? [], type, query);
  const visible = filtered.slice(0, limit);
  const types = Object.entries(data?.types ?? {});
  const omitted = notesOmittedByTruncation({
    truncated: data?.truncated ?? false, type, query, types: data?.types ?? {}, matched: filtered.length,
  });
  const truncatedHint = omitted > 0 ? t('NOTES.TYPE_TRUNCATED', { count: omitted, shown: data?.notes.length ?? 0, total: data?.total ?? 0 }) : '';

  return (
    <section className="note-page">
      <h2>{t('UX.TECHNICAL_NOTES')}</h2>
      <p className="note-muted">{t('NOTES.INTRO')}</p>

      <div className="note-filters">
        <label className="hub-note-search">{t('UX.SEARCH_NOTES')}<input className="cp-input" type="search" value={query} placeholder={t('UX.SEARCH_HINT')} onChange={event => { patch({ q: event.target.value }); setLimit(50); }} /></label>
        {isServiceLocked ? null : <ServiceFilter services={services.map(item => ({ slug: item.reg_slug, name: item.reg_name || item.reg_slug }))} value={service} onChange={(value) => {
          patch({ type: undefined });
          setLimit(50);
          onServiceChange?.(value);
        }} />}
        <div className="note-types" role="group" aria-label={t('NOTES.TYPE_FILTER')}>
          <button type="button" className={`cp-chip${type === '' ? ' note-chip--on' : ''}`}
            aria-pressed={type === ''} onClick={() => { patch({ type: 'all' }); setLimit(50); }}>
            {t('NOTES.ALL_TYPES')}{data ? ` (${data.total})` : ''}
          </button>
          {types.map(([kind, count]) => (
            <button key={kind} type="button" className={`cp-chip${type === kind ? ' note-chip--on' : ''}`}
              aria-pressed={type === kind} onClick={() => { patch({ type: kind }); setLimit(50); }}>
              {t(`NOTES.TYPE.${kind}`, { defaultValue: kind })} ({count})
            </button>
          ))}
        </div>
      </div>
      <p className="hub-note-results" role="status">{t('UX.SHOWING', { visible: visible.length, total: filtered.length })}</p>
      {truncatedHint && visible.length > 0 ? <p className="note-muted" role="note">{truncatedHint}</p> : null}

      <div className="cp-card" aria-busy={request.isLoading}>
        {request.isLoading ? <TableSkeleton columns="1fr 1fr" rows={4} /> : request.error ? (
          <ErrorState error={request.error} onRetry={request.reload} />
        ) : visible.length > 0 ? (
          <ul className="note-list">
            {visible.map((note) => (
              <li key={note.slug} className="note-list-item">
                <a className="note-link" href={`#${routeToHash({ screen: 'note', env, noteSlug: note.slug, ...(isServiceLocked ? { search: new URLSearchParams({ from: service }).toString() } : {}) })}`}>
                  {note.title || note.slug}
                </a>
                <div className="note-meta">
                  <span className="cp-chip">{t(`NOTES.TYPE.${note.type}`, { defaultValue: note.type })}</span>
                  {note.service ? <span>{serviceName(note.service)}</span> : null}
                  {note.module ? <span>{t('NOTES.MODULE', { name: note.module })}</span> : null}
                  <span className="cp-code note-muted">{note.slug}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : truncatedHint
          ? <EmptyState icon="info" title={t('NOTES.EMPTY_TRUNCATED')} body={truncatedHint} />
          : <EmptyState icon="description" title={t('NOTES.EMPTY')} />}
      </div>
      {visible.length < filtered.length && <button className="cp-btn cp-btn--ghost" type="button" onClick={() => setLimit(value => value + 50)}>{t('UX.SHOW_MORE')}</button>}
      {data?.truncated ? <p className="note-muted">{t('NOTES.TRUNCATED', { shown: data.notes.length, total: data.total })}</p> : null}
    </section>
  );
}
