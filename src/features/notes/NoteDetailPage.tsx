/** SMART — una nota completa: su cuerpo en markdown y de dónde sale. */
import { useTranslation } from 'react-i18next';
import { fetchNote } from '@/api/notes.api';
import { fetchServiceRoutine } from '@/api/routine.api';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useServiceName } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import { formatDateTime } from '@/utils/format';
import type { Environment } from '@/types/api';
import { ContractChecksSection } from './contract/ContractChecksSection';
import { MarkdownView } from './MarkdownView';
import './notes.css';

interface NoteDetailPageProps {
  env: Environment;
  noteSlug: string;
}

export function NoteDetailPage({ env, noteSlug }: NoteDetailPageProps): React.ReactElement {
  const { t } = useTranslation();
  const serviceName = useServiceName();
  const request = useAsync((signal) => fetchNote(noteSlug, signal), [noteSlug]);
  const contractRows = request.data?.contract_checks ?? [];
  // La rutina solo importa si la nota tiene endpoints que comprobar; si no, ni se pide.
  const routineService = contractRows.length > 0 ? request.data?.service ?? null : null;
  const routine = useAsync(
    (signal) => (routineService ? fetchServiceRoutine(routineService, signal) : Promise.resolve(null)),
    [routineService],
  );

  if (request.error) return <ErrorState error={request.error} onRetry={request.reload} />;
  if (!request.data) return <TableSkeleton rows={4} columns="1fr 1fr" />;
  const note = request.data;
  const noteHref = (slug: string): string => `#${routeToHash({ screen: 'note', env, noteSlug: slug })}`;

  return (
    <section className="note-page">
      <header>
        <h1>{note.title || note.slug}</h1>
        <div className="note-meta">
          <span className="cp-chip">{t(`NOTES.TYPE.${note.type}`, { defaultValue: note.type })}</span>
          {note.service ? <span>{serviceName(note.service)}</span> : null}
          {note.module ? <span>{t('NOTES.MODULE', { name: note.module })}</span> : <span className="note-muted">{t('NOTES.NO_MODULE')}</span>}
          {note.note_state ? (
            <span
              className={`note-state note-state--${note.note_state}`}
              title={note.change_detected ? t('NOTES.STATE_CHANGED') : undefined}
            >
              {t(`NOTES.STATE.${note.note_state}`)}
              {note.change_detected ? ` · ${t('NOTES.STATE_CHANGED_SHORT')}` : ''}
            </span>
          ) : null}
          {note.status ? <span className="note-muted">{note.status}</span> : null}
          <span className="note-muted">{t('NOTES.UPDATED', { date: formatDateTime(note.updated_at) })}</span>
        </div>
        <p className="cp-code note-muted">{note.slug}</p>
      </header>

      <article className="cp-card note-article">
        <MarkdownView source={note.body} links={note.links} noteHref={noteHref} />
      </article>

      {contractRows.length > 0 ? <ContractChecksSection rows={contractRows} routine={routine.data} /> : null}

      {note.source_files.length > 0 ? (
        <section className="cp-card note-side">
          <h2>{t('NOTES.SOURCE_FILES')}</h2>
          <ul>{note.source_files.map((file) => <li key={file} className="cp-code">{file}</li>)}</ul>
        </section>
      ) : null}
    </section>
  );
}
