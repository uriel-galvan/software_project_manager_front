/** DUMB — la rutina nocturna día por día: una marca por día para el código y otra para los contratos. */
import { useTranslation } from 'react-i18next';
import { formatDate, formatDateTime } from '@/utils/format';
import type { RoutineKind, RoutineKindStatus, ServiceRoutine } from '@/types/contract';

interface RoutineStripProps {
  routine: ServiceRoutine;
}

const KINDS: RoutineKind[] = ['check', 'contract'];

type Translate = (key: string, options?: Record<string, string | number>) => string;

function routineNote(status: RoutineKindStatus, staleHours: number, lastOk: string | null, t: Translate): string {
  if (status.last === null) return t('CONTRACT.ROUTINE.NEVER');
  if (status.is_stale) return t('CONTRACT.ROUTINE.STALE', { hours: staleHours, date: formatDateTime(lastOk) });
  if (lastOk !== null) return t('CONTRACT.ROUTINE.LAST_OK', { date: formatDateTime(lastOk) });
  // Solo corridas manuales: todavía no está en la rutina nocturna.
  return t('CONTRACT.ROUTINE.ONLY_MANUAL', {
    date: formatDateTime(status.last.finished_at),
    status: t(`CONTRACT.ROUTINE.STATUS.${status.last.status}`),
  });
}

function RoutineRow({ kind, status, staleHours }: {
  kind: RoutineKind;
  status: RoutineKindStatus;
  staleHours: number;
}): React.ReactElement {
  const { t } = useTranslation();
  const lastOk = status.last_nightly_ok?.finished_at ?? null;

  return (
    <div className="routine-row">
      <span className="routine-kind">{t(`CONTRACT.ROUTINE.KIND.${kind}`)}</span>
      <ol className="routine-days" aria-label={t(`CONTRACT.ROUTINE.KIND.${kind}`)}>
        {status.days.map((day) => (
          <li
            key={day.date}
            className={`routine-day routine-day--${day.status}`}
            title={t('CONTRACT.ROUTINE.DAY', {
              date: formatDate(`${day.date}T12:00:00`),
              status: t(`CONTRACT.ROUTINE.STATUS.${day.status}`),
            })}
          />
        ))}
      </ol>
      <span className={status.is_stale ? 'routine-note routine-note--stale' : 'routine-note'}>
        {routineNote(status, staleHours, lastOk, t)}
      </span>
    </div>
  );
}

export function RoutineStrip({ routine }: RoutineStripProps): React.ReactElement {
  const { t } = useTranslation();

  return (
    <div className="routine-strip">
      <h3>{t('CONTRACT.ROUTINE.TITLE')}</h3>
      {KINDS.map((kind) => (
        <RoutineRow key={kind} kind={kind} status={routine[kind]} staleHours={routine.stale_hours} />
      ))}
    </div>
  );
}
