/** DUMB — los archivos del módulo con cuántos símbolos tiene cada uno; elegir uno filtra la tabla de símbolos. */
import { useTranslation } from 'react-i18next';

interface ModuleFilesProps {
  files: ReadonlyArray<{ file: string; symbols: number }>;
  onOpen: (file: string) => void;
}

export function ModuleFiles({ files, onOpen }: ModuleFilesProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section aria-label={t('UX.MOD_FILES_TITLE')} data-testid="module-files">
      {files.length === 0 ? <p className="cg-muted">{t('UX.MOD_FILES_EMPTY')}</p> : (
        <ul className="cg-call-list">
          {files.map((entry) => (
            <li key={entry.file}>
              <button type="button" className="cg-link cp-code" onClick={() => onOpen(entry.file)}
                title={t('UX.MOD_FILES_OPEN', { file: entry.file })}>{entry.file}</button>
              <span className="cg-muted">{t('UX.MOD_FILES_COUNT', { count: entry.symbols })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
