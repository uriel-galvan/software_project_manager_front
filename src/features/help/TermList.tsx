/** DUMB — la lista de términos: por letra cuando no se busca; por motivo (texto / significado) cuando sí. */
import { useTranslation } from 'react-i18next';
import type { GlossaryHit, NoteSummary } from '@/types/notes';
import { groupByLetter, matchKey, splitHits } from './glossaryModel';

interface TermListProps {
  notes: readonly NoteSummary[];
  /** Con búsqueda, los resultados con su motivo; sin ella, `null`. */
  hits: readonly GlossaryHit[] | null;
  selected: string | null;
  onSelect: (slug: string) => void;
}

function Row({ note, match, isSelected, onSelect }: { note: NoteSummary; match?: GlossaryHit['match']; isSelected: boolean; onSelect: (slug: string) => void }): React.ReactElement {
  const { t } = useTranslation();
  return (
    <li>
      <button type="button" className={`gl-row${isSelected ? ' is-selected' : ''}`} aria-current={isSelected ? 'true' : undefined} onClick={() => onSelect(note.slug)}>
        <span className="gl-row-title">{note.title}</span>
        <span className="gl-row-side">
          {match ? <span className={`gl-why gl-why--${match}`}>{t(matchKey(match))}</span> : null}
          <span className="gl-row-service">{note.service ?? t('UX.GLOSSARY_BIZ_NO_SERVICE')}</span>
        </span>
      </button>
    </li>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }): React.ReactElement {
  return (
    <section className="gl-group">
      <h3 className="gl-letter">{title}</h3>
      {hint ? <p className="gl-hint">{hint}</p> : null}
      <ul className="gl-rows">{children}</ul>
    </section>
  );
}

export function TermList({ notes, hits, selected, onSelect }: TermListProps): React.ReactElement {
  const { t } = useTranslation();
  if (hits === null) {
    return (
      <nav className="gl-list" aria-label={t('UX.GLOSSARY_LIST_ARIA')} data-testid="glossary-list">
        {groupByLetter(notes).map((group) => (
          <Section key={group.letter} title={group.letter}>
            {group.notes.map((note) => <Row key={note.slug} note={note} isSelected={selected === note.slug} onSelect={onSelect} />)}
          </Section>
        ))}
      </nav>
    );
  }
  const { text, meaning } = splitHits(hits);
  return (
    <nav className="gl-list" aria-label={t('UX.GLOSSARY_LIST_ARIA')} data-testid="glossary-results">
      {text.length > 0 ? (
        <Section title={t('UX.GLOSSARY_SECTION_TEXT', { count: text.length })}>
          {text.map((hit) => <Row key={hit.slug} note={hit} match={hit.match} isSelected={selected === hit.slug} onSelect={onSelect} />)}
        </Section>
      ) : null}
      {meaning.length > 0 ? (
        <Section title={t('UX.GLOSSARY_SECTION_MEANING', { count: meaning.length })} hint={t('UX.GLOSSARY_MEANING_HINT')}>
          {meaning.map((hit) => <Row key={hit.slug} note={hit} match={hit.match} isSelected={selected === hit.slug} onSelect={onSelect} />)}
        </Section>
      ) : null}
    </nav>
  );
}
