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
import type { Environment } from '@/types/api';
import './notes.css';

interface NotesPageProps {
  env: Environment;
  /** Servicio con el que abre el filtro (desde la ficha de documentación). */
  initialService?: string;
  onServiceChange: (service: string) => void;
}

export function NotesPage({ env, initialService = '', onServiceChange }: NotesPageProps): React.ReactElement {
  const { t } = useTranslation();
  const { rows } = useHub();
  const serviceName = useServiceName();
  const [service, setService] = useState(initialService);
  const [type, setType] = useState('');
  const request = useAsync((signal) => fetchNotes({ service: service || undefined }, signal), [service]);

  const data = request.data;
  const visible = (data?.notes ?? []).filter((note) => !type || note.type === type);
  const types = Object.entries(data?.types ?? {});

  return (
    <main className="note-page">
      <h1>{t('NOTES.TITLE')}</h1>
      <p className="note-muted">{t('NOTES.INTRO')}</p>

      <div className="note-filters">
        <ServiceFilter services={rows} value={service} onChange={(value) => {
          setService(value);
          setType('');
          onServiceChange(value);
        }} />
        <div className="note-types" role="group" aria-label={t('NOTES.TYPE_FILTER')}>
          <button type="button" className={`cp-chip${type === '' ? ' note-chip--on' : ''}`}
            aria-pressed={type === ''} onClick={() => setType('')}>
            {t('NOTES.ALL_TYPES')}{data ? ` (${data.total})` : ''}
          </button>
          {types.map(([kind, count]) => (
            <button key={kind} type="button" className={`cp-chip${type === kind ? ' note-chip--on' : ''}`}
              aria-pressed={type === kind} onClick={() => setType(kind)}>
              {t(`NOTES.TYPE.${kind}`, { defaultValue: kind })} ({count})
            </button>
          ))}
        </div>
      </div>

      <div className="cp-card" aria-busy={request.isLoading}>
        {request.isLoading ? <TableSkeleton columns="1fr 1fr" rows={4} /> : request.error ? (
          <ErrorState error={request.error} onRetry={request.reload} />
        ) : visible.length > 0 ? (
          <ul className="note-list">
            {visible.map((note) => (
              <li key={note.slug} className="note-list-item">
                <a className="note-link" href={`#${routeToHash({ screen: 'note', env, noteSlug: note.slug })}`}>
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
        ) : <EmptyState icon="description" title={t('NOTES.EMPTY')} />}
      </div>
      {data?.truncated ? <p className="note-muted">{t('NOTES.TRUNCATED', { shown: data.notes.length, total: data.total })}</p> : null}
    </main>
  );
}
