/** DUMB — las versiones de una nota: número, origen, quién y cuándo; elegir una la compara con la de hoy. */
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/utils/format';
import type { NoteVersion } from '@/types/notes';

interface NoteVersionTableProps {
  versions: NoteVersion[];
  current: number | null;
  selected: number | null;
  canRestore: boolean;
  onSelect: (version: number) => void;
  onRestore: (version: number) => void;
}

export function NoteVersionTable({
  versions,
  current,
  selected,
  canRestore,
  onSelect,
  onRestore,
}: NoteVersionTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="note-versions">
      {versions.map((row) => (
        <li key={row.version} className={row.version === selected ? 'note-versions__row is-selected' : 'note-versions__row'}>
          <strong>v{row.version}</strong>
          <span>{t(`NOTES.VERSIONS.ORIGIN.${row.origin}`)}</span>
          {row.restored_from !== null ? <span className="note-muted">{t('NOTES.VERSIONS.FROM', { version: row.restored_from })}</span> : null}
          <span className="note-muted">{row.by || '—'}</span>
          <span className="note-muted">{formatDateTime(row.at)}</span>
          {row.version === current ? (
            <span className="cp-chip">{t('NOTES.VERSIONS.CURRENT')}</span>
          ) : (
            <span className="note-versions__actions">
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onSelect(row.version)}>
                {t('NOTES.VERSIONS.COMPARE')}
              </button>
              {canRestore ? (
                <button type="button" className="cp-btn cp-btn--ghost note-action--destructive" onClick={() => onRestore(row.version)}>
                  {t('NOTES.LIFECYCLE.ACTION.restaurar-version')}
                </button>
              ) : null}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
