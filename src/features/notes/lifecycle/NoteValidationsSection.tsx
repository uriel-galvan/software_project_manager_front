/** DUMB — confirmaciones e invalidaciones de una nota y su línea base de hoy por endpoint (fase H). */
import { useTranslation } from 'react-i18next';
import { reviewReasonKey } from '@/utils/docs';
import { formatDateTime } from '@/utils/format';
import type { NoteValidations } from '@/types/notes';

interface NoteValidationsSectionProps {
  validations: NoteValidations;
}

const SHORT_COMMIT = 7;

export function NoteValidationsSection({ validations }: NoteValidationsSectionProps): React.ReactElement | null {
  const { t } = useTranslation();
  const { events, basis } = validations;
  if (events.length === 0 && basis.length === 0) return null;

  return (
    <section className="cp-card note-side">
      <h2>{t('NOTES.VALIDATIONS.TITLE')}</h2>
      {events.length > 0 ? (
        <>
          <h3>{t('NOTES.VALIDATIONS.EVENTS')}</h3>
          <ul className="note-lifecycle__history">
            {events.map((event) => (
              <li key={`${event.at}-${event.kind}`}>
                <span className="note-muted">{formatDateTime(event.at)}</span>{' '}
                <strong className={event.kind === 'invalidacion' ? 'note-action--destructive' : undefined}>
                  {t(`NOTES.VALIDATIONS.KIND.${event.kind}`)}
                </strong>{' '}
                {t('NOTES.LIFECYCLE.BY', { by: event.by })}
                {' · '}
                {event.without_ast
                  ? t('NOTES.VALIDATIONS.WITHOUT_AST')
                  : t('NOTES.VALIDATIONS.AGAINST', { commit: event.commit.slice(0, SHORT_COMMIT) })}
                {event.reviewed_commit
                  ? ` · ${t('NOTES.VALIDATIONS.REVIEWED', { commit: event.reviewed_commit.slice(0, SHORT_COMMIT) })}`
                  : ''}
                {event.reason ? <> · {event.reason}</> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {basis.length > 0 ? (
        <>
          <h3>{t('NOTES.VALIDATIONS.BASIS')}</h3>
          <ul className="note-lifecycle__history">
            {basis.map((row) => (
              <li key={`${row.method} ${row.path}`}>
                <span className="cp-code">
                  {row.method} {row.path}
                </span>
                {' · '}
                {row.commit ? t('NOTES.VALIDATIONS.AGAINST', { commit: row.commit.slice(0, SHORT_COMMIT) }) : t('NOTES.VALIDATIONS.WITHOUT_AST')}
                {!row.code_checked ? ` · ${t('NOTES.VALIDATIONS.NOT_CHECKED')}` : ''}
                {row.attested ? ` · ${t('NOTES.VALIDATIONS.ATTESTED')}` : ''}
                {row.invalidated ? (
                  <span className="note-action--destructive"> · {t(reviewReasonKey(row.invalidated))}</span>
                ) : null}
                <span className="note-muted"> · {formatDateTime(row.recorded_at)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
