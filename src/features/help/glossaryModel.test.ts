import { describe, expect, it } from 'vitest';
import type { GlossaryHit, NoteSummary } from '@/types/notes';
import { groupByLetter, letterOf, matchKey, serviceCounts, splitHits } from './glossaryModel';

const note = (title: string, service: string | null = 'apps'): NoteSummary => ({
  slug: `${service ?? 'x'}/${title}`, title, type: 'glosario', service, module: '', status: 'ok', obsolete: false, reviewed: true, updated_at: '',
});

describe('el glosario del negocio', () => {
  it('agrupa por letra sin acentos y manda lo que no es letra a «#»', () => {
    expect(letterOf('Árbol')).toBe('A');
    expect(letterOf('(ocupación)')).toBe('#');
    const groups = groupByLetter([note('Cuenta'), note('Asignación'), note('CFDI'), note('Álbum')]);
    expect(groups.map((g) => [g.letter, g.notes.map((n) => n.title)])).toEqual([
      ['A', ['Álbum', 'Asignación']], ['C', ['CFDI', 'Cuenta']]]);
  });

  it('cuenta los términos por servicio y deja «sin servicio» al final', () => {
    expect(serviceCounts([note('a', null), note('b', 'helpdesk'), note('c', 'apps'), note('d', 'apps')])).toEqual([
      { service: 'apps', count: 2 }, { service: 'helpdesk', count: 1 }, { service: null, count: 1 }]);
  });

  it('separa lo de texto de lo semántico y nombra el motivo', () => {
    const hit = (match: GlossaryHit['match']): GlossaryHit => ({ ...note(match), match });
    const { text, meaning } = splitHits([hit('exact'), hit('meaning'), hit('body')]);
    expect(text.map((h) => h.match)).toEqual(['exact', 'body']);
    expect(meaning).toHaveLength(1);
    expect(matchKey('meaning')).toBe('UX.GLOSSARY_MATCH_MEANING');
  });
});
