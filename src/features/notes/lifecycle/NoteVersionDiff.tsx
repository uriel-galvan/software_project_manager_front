/** DUMB — un diff unificado por líneas, con las añadidas y quitadas marcadas. */
import { useTranslation } from 'react-i18next';
import { diffLineKind } from '@/utils/noteLifecycle';
import type { NoteVersionDiff as Diff } from '@/types/notes';

interface NoteVersionDiffProps {
  diff: Diff;
}

export function NoteVersionDiff({ diff }: NoteVersionDiffProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="note-diff">
      <p className="note-muted">
        {t('NOTES.VERSIONS.DIFF_SUMMARY', { from: diff.from, to: diff.to, added: diff.added, removed: diff.removed })}
      </p>
      {diff.diff.length === 0 ? (
        <p className="note-muted">{t('NOTES.VERSIONS.NO_DIFF')}</p>
      ) : (
        <pre className="note-diff__body">
          {diff.diff.map((line, index) => (
            <span key={index} className={`note-diff__line note-diff__line--${diffLineKind(line)}`}>
              {line}
              {'\n'}
            </span>
          ))}
        </pre>
      )}
    </div>
  );
}
