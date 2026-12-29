/** DUMB — el estado de vida de una nota (vigente, retirada, obsoleta), quién la retiró y su bitácora. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import { isDestructive } from '@/utils/noteLifecycle';
import type { NoteAction, NoteLifecycle } from '@/types/notes';

interface NoteLifecycleSectionProps {
  lifecycle: NoteLifecycle;
  /** Vacío si quien mira no puede cambiarla (el hub exige escritura en el servicio). */
  actions: NoteAction[];
  noteHref: (slug: string) => string;
  onAction: (action: NoteAction) => void;
}

export function NoteLifecycleSection({
  lifecycle,
  actions,
  noteHref,
  onAction,
}: NoteLifecycleSectionProps): React.ReactElement | null {
  const { t } = useTranslation();
  const { retired, state_history: history } = lifecycle;
  if (lifecycle.state === 'vigente' && !lifecycle.has_proposal && history.length === 0 && actions.length === 0) {
    return null;
  }

  return (
    <section className="cp-card note-side note-lifecycle">
      <h2>{t('NOTES.LIFECYCLE.TITLE')}</h2>
      <p>
        <span className={`note-life note-life--${lifecycle.state}`}>{t(`NOTES.LIFECYCLE.STATE.${lifecycle.state}`)}</span>
        {lifecycle.has_proposal ? <span className="note-muted"> · {t('NOTES.LIFECYCLE.HAS_PROPOSAL')}</span> : null}
      </p>

      {retired ? (
        <p className="note-lifecycle__retired">
          {t('NOTES.LIFECYCLE.RETIRED_BY', { by: retired.by ?? '—', date: formatDateTime(retired.at) })}
          {retired.reason ? <> · {retired.reason}</> : null}
          {retired.replaced_by ? (
            <>
              {' · '}
              {t('NOTES.LIFECYCLE.REPLACED_BY')} <a href={noteHref(retired.replaced_by)}>{retired.replaced_by}</a>
            </>
          ) : null}
        </p>
      ) : null}

      {actions.length > 0 ? (
        <div className="note-lifecycle__actions">
          {actions.map((action) => (
            <button
              key={action}
              type="button"
              className={`cp-btn cp-btn--ghost${isDestructive(action) ? ' note-action--destructive' : ''}`}
              onClick={() => onAction(action)}
            >
              {t(`NOTES.LIFECYCLE.ACTION.${action}`)}
            </button>
          ))}
        </div>
      ) : null}

      {history.length > 0 ? (
        <>
          <h3>{t('NOTES.LIFECYCLE.HISTORY')}</h3>
          <ul className="note-lifecycle__history">
            {history.map((entry) => (
              <li key={`${entry.at}-${entry.action}`}>
                <span className="note-muted">{formatDateTime(entry.at)}</span>{' '}
                <strong>{t(`NOTES.LIFECYCLE.ACTION.${entry.action}`)}</strong>{' '}
                {t('NOTES.LIFECYCLE.BY', { by: entry.by })} · {entry.reason}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
