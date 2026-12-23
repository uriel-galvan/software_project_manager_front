/**
 * SMART — la documentación del módulo de código elegido: los módulos documentados del hub que le corresponden (por los
 * endpoints de sus notas o por su nombre) y, de cada uno, su nota de módulo. Carga solo la nota del módulo elegido.
 */
import { useTranslation } from 'react-i18next';
import { fetchNote } from '@/api/notes.api';
import { MarkdownView } from '@/features/notes/MarkdownView';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { CodeUnitDoc } from '@/types/codegraph';
import '@/features/notes/notes.css';

interface ModuleDocumentationProps {
  unit: string;
  docs: readonly CodeUnitDoc[];
  env: Environment;
}

export function ModuleDocumentation({ unit, docs, env }: ModuleDocumentationProps): React.ReactElement {
  const { t } = useTranslation();
  const noteHref = (slug: string): string => `#${routeToHash({ screen: 'note', env, noteSlug: slug })}`;

  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.DOCS.TITLE', { unit })} data-testid="code-docs">
      <h2>{t('CODEGRAPH.DOCS.TITLE', { unit })}</h2>
      {docs.length === 0 ? (
        <p className="cg-muted" data-testid="code-docs-none">{t('CODEGRAPH.DOCS.NONE')}</p>
      ) : (
        <>
          <p className="cg-muted">{t('CODEGRAPH.DOCS.HELP')}</p>
          {docs.map((doc) => (
            <article key={doc.key} className="cg-doc" data-module={doc.key}>
              <header className="cg-doc-head">
                <h3>{doc.name}</h3>
                <span className="cp-chip">
                  {doc.matchedBy === 'endpoints'
                    ? t('CODEGRAPH.DOCS.MATCHED_ENDPOINTS', { count: doc.endpoints })
                    : t('CODEGRAPH.DOCS.MATCHED_NAME')}
                </span>
                <span className="cg-muted">{t('CODEGRAPH.DOCS.ENDPOINT_NOTES', { count: doc.endpointNotes })}</span>
              </header>
              {doc.moduleNote ? (
                <ModuleNote slug={doc.moduleNote} noteHref={noteHref} />
              ) : (
                <p className="cg-muted">{t('CODEGRAPH.DOCS.NO_MODULE_NOTE')}</p>
              )}
            </article>
          ))}
        </>
      )}
    </section>
  );
}

interface ModuleNoteProps {
  slug: string;
  noteHref: (slug: string) => string;
}

function ModuleNote({ slug, noteHref }: ModuleNoteProps): React.ReactElement {
  const { t } = useTranslation();
  const note = useAsync((signal) => fetchNote(slug, signal), [slug]);

  if (note.error) return <p className="cg-muted">{t('CODEGRAPH.DOCS.NOTE_ERROR')}</p>;
  if (!note.data) return <p className="cg-muted" role="status">{t('CODEGRAPH.DOCS.NOTE_LOADING')}</p>;
  return (
    <>
      <div className="cg-doc-body" data-testid="code-docs-note">
        <MarkdownView source={note.data.body} links={note.data.links} noteHref={noteHref} />
      </div>
      <a className="cg-doc-link" href={noteHref(slug)}>{t('CODEGRAPH.DOCS.OPEN_NOTE')}</a>
    </>
  );
}
