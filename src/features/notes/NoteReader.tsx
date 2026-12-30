/** DUMB — lectura de una nota: título y definición arriba, cuerpo al centro y un carril con referencias, relacionadas y otros nombres. */
import { useTranslation } from 'react-i18next';
import type { NoteDetail } from '@/types/notes';
import { MarkdownView } from './MarkdownView';
import { readNote } from './noteReading';
import './noteReader.css';

interface NoteReaderProps {
  note: NoteDetail;
  noteHref: (slug: string) => string;
  /** Si viene, los enlaces a otras notas se abren aquí mismo (glosario) en vez de navegar. */
  onOpenNote?: (slug: string) => void;
  /** Con `false` no pinta el chip y el título (la pantalla ya trae su cabecera). */
  showTitle?: boolean;
  testId?: string;
}

export function NoteReader({ note, noteHref, onOpenNote, showTitle = true, testId }: NoteReaderProps): React.ReactElement {
  const { t } = useTranslation();
  const reading = readNote(note.body);
  // El título de la nota ya trae «— subtítulo»; el subtítulo se pinta aparte, debajo.
  const shownTitle = reading.lede && note.title.endsWith(reading.lede)
    ? note.title.slice(0, note.title.length - reading.lede.length).replace(/\s*[—–-]\s*$/, '')
    : note.title;
  const related = note.links.filter((link) => link.slug !== null && link.slug !== note.slug);
  const hasRail = reading.refs.length > 0 || related.length > 0 || note.aliases.length > 0;
  return (
    <article className="nr" aria-labelledby={showTitle ? 'nr-title' : undefined} data-testid={testId}>
      <div className={hasRail ? 'nr-grid nr-grid--rail' : 'nr-grid'}>
        <div className="nr-main">
          {showTitle ? (
            <>
              <span className="nr-service">{note.service ?? t('UX.GLOSSARY_BIZ_NO_SERVICE')}</span>
              <h2 id="nr-title">{shownTitle}</h2>
            </>
          ) : null}
          {reading.lede ? <p className="nr-lede">{reading.lede}</p> : null}
          {reading.questions.length > 0 ? (
            <aside className="nr-answers" aria-label={t('UX.GLOSSARY_ANSWERS')}>
              <h3>{t('UX.GLOSSARY_ANSWERS')}</h3>
              <ul>{reading.questions.map((question) => <li key={question}>{question}</li>)}</ul>
            </aside>
          ) : null}
          <div className="nr-body"><MarkdownView source={reading.body} links={note.links} noteHref={noteHref} onOpenNote={onOpenNote} /></div>
        </div>
        {hasRail ? (
          <aside className="nr-rail" aria-label={t('UX.GLOSSARY_RAIL')}>
            {reading.refs.length > 0 ? (
              <section>
                <h3>{t('UX.GLOSSARY_REFS')}</h3>
                <ol className="nr-refs">{reading.refs.map((ref) => <li key={ref} className="cp-code">{ref}</li>)}</ol>
              </section>
            ) : null}
            {related.length > 0 ? (
              <section>
                <h3>{t('UX.GLOSSARY_RELATED')}</h3>
                <ul className="nr-related">
                  {related.map((link) => {
                    const target = link.slug ?? '';
                    const label = `${link.title ?? link.target} →`;
                    return (
                      <li key={link.target}>
                        {onOpenNote
                          ? <button type="button" className="nr-related-btn" onClick={() => onOpenNote(target)}>{label}</button>
                          : <a className="nr-related-btn" href={noteHref(target)}>{label}</a>}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}
            {note.aliases.length > 0 ? (
              <section>
                <h3>{t('UX.GLOSSARY_ALSO_KNOWN')}</h3>
                <ul className="nr-tags">{note.aliases.map((alias) => <li key={alias} className="cp-code">{alias}</li>)}</ul>
              </section>
            ) : null}
            {onOpenNote ? <a className="nr-open" href={noteHref(note.slug)}>{t('UX.GLOSSARY_BIZ_OPEN')}</a> : null}
          </aside>
        ) : onOpenNote ? <a className="nr-open" href={noteHref(note.slug)}>{t('UX.GLOSSARY_BIZ_OPEN')}</a> : null}
      </div>
    </article>
  );
}
