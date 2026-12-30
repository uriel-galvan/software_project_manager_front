/** SMART — los términos de negocio que el hub ya tiene escritos: las notas de tipo glosario de todos los servicios. La definición se trae al abrir cada una. */
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchNote, fetchNotes } from '@/api/notes.api';
import { MarkdownView } from '@/features/notes/MarkdownView';
import { useHub } from '@/features/shell/HubContext';
import { routeToHash } from '@/hooks/useHashRoute';
import { useAsync } from '@/hooks/useAsync';
import type { NoteSummary } from '@/types/notes';

interface BusinessGlossaryProps {
  /** Texto en minúsculas que se busca en el título y el servicio. */
  needle: string;
}

function Definition({ note }: { note: NoteSummary }): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const request = useAsync((signal) => fetchNote(note.slug, signal), [note.slug]);
  const href = (slug: string): string => `#${routeToHash({ screen: 'note', env: hub.environment, noteSlug: slug })}`;
  if (request.isLoading) return <p className="hub-muted" role="status">{t('UX.GLOSSARY_BIZ_LOADING')}</p>;
  if (request.error || !request.data) return <p className="hub-muted" role="alert">{t('UX.GLOSSARY_BIZ_ERROR')}</p>;
  return (
    <>
      {request.data.aliases.length > 0 ? <p className="hub-muted">{t('UX.GLOSSARY_BIZ_ALIASES', { aliases: request.data.aliases.join(', ') })}</p> : null}
      <MarkdownView source={request.data.body} links={request.data.links} noteHref={href} />
    </>
  );
}

export function BusinessGlossary({ needle }: BusinessGlossaryProps): React.ReactElement | null {
  const { t } = useTranslation();
  const hub = useHub();
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [query, setQuery] = useState<string>(needle);
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(needle), 250);
    return () => window.clearTimeout(timer);
  }, [needle]);
  const request = useAsync((signal) => fetchNotes({ type: 'glosario', query, withSummary: true }, signal), [hub.environment, query]);
  const [total, setTotal] = useState<number>(0);
  useEffect(() => { if (request.data && !query) setTotal(request.data.total); }, [request.data, query]);
  const notes = [...(request.data?.notes ?? [])].sort((a, b) => a.title.localeCompare(b.title));
  const toggle = (slug: string): void => setOpen((current) => {
    const next = new Set(current);
    if (!next.delete(slug)) next.add(slug);
    return next;
  });
  if (request.error) return <p className="hub-muted" role="alert">{t('UX.GLOSSARY_BIZ_ERROR')}</p>;
  if (!request.isLoading && !query && notes.length === 0) return null;
  return (
    <section aria-labelledby="hub-biz-glossary" className="hub-help-biz">
      <h2 id="hub-biz-glossary">{t('UX.GLOSSARY_BIZ_TITLE', { count: total || notes.length })}</h2>
      <p className="hub-muted">{t('UX.GLOSSARY_BIZ_INTRO')}</p>
      {request.isLoading && notes.length === 0 ? <p className="hub-muted" role="status">{t('UX.GLOSSARY_BIZ_LOADING')}</p> : null}
      {!request.isLoading && notes.length === 0 ? <p className="hub-muted">{t('UX.HELP_EMPTY')}</p> : null}
      <div className="hub-help-grid">
        {notes.map((note) => {
          const isOpen = open.has(note.slug);
          return (
            <article key={note.slug} className="cp-card hub-help-card">
              <h3>{note.title}</h3>
              <p className="hub-muted">{note.service ?? t('UX.GLOSSARY_BIZ_NO_SERVICE')}</p>
              {note.aliases && note.aliases.length > 0 ? <p className="hub-muted">{t('UX.GLOSSARY_BIZ_ALIASES', { aliases: note.aliases.join(', ') })}</p> : null}
              {note.excerpt ? <p>{note.excerpt}</p> : null}
              <button type="button" className="cp-btn cp-btn--ghost" aria-expanded={isOpen} onClick={() => toggle(note.slug)}>
                {isOpen ? t('UX.GLOSSARY_BIZ_HIDE') : t('UX.GLOSSARY_BIZ_SHOW')}
              </button>
              {isOpen ? <div className="hub-help-definition"><Definition note={note} />
                <a href={`#${routeToHash({ screen: 'note', env: hub.environment, noteSlug: note.slug })}`}>{t('UX.GLOSSARY_BIZ_OPEN')}</a></div> : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
