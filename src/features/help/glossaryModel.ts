/** Cálculos puros del glosario del negocio: letras, servicios y por qué coincidió cada resultado. */
import type { GlossaryHit, GlossaryMatch, NoteSummary } from '@/types/notes';

export interface LetterGroup<T extends NoteSummary> {
  letter: string;
  notes: T[];
}

/** «Árbol» → «A»: la letra de la lista, sin acentos; lo que no es letra va bajo «#». */
export function letterOf(title: string): string {
  const first = title.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : '#';
}

export function byTitle(a: NoteSummary, b: NoteSummary): number {
  return a.title.localeCompare(b.title, 'es');
}

export function groupByLetter<T extends NoteSummary>(notes: readonly T[]): LetterGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const note of [...notes].sort(byTitle)) {
    const letter = letterOf(note.title);
    groups.set(letter, [...(groups.get(letter) ?? []), note]);
  }
  return [...groups.entries()].map(([letter, list]) => ({ letter, notes: list }));
}

/** Los servicios que tienen términos, de más a menos; `null` = sin servicio. */
export function serviceCounts(notes: readonly NoteSummary[]): Array<{ service: string | null; count: number }> {
  const counts = new Map<string | null, number>();
  for (const note of notes) counts.set(note.service, (counts.get(note.service) ?? 0) + 1);
  return [...counts.entries()]
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => (a.service === null ? 1 : b.service === null ? -1 : a.service.localeCompare(b.service)));
}

/** Lo que salió del filtro de texto y lo que se agregó por significado, cada uno aparte. */
export function splitHits(hits: readonly GlossaryHit[]): { text: GlossaryHit[]; meaning: GlossaryHit[] } {
  return { text: hits.filter((hit) => hit.match !== 'meaning'), meaning: hits.filter((hit) => hit.match === 'meaning') };
}

/** La clave i18n del motivo de cada coincidencia. */
export function matchKey(match: GlossaryMatch): string {
  return `UX.GLOSSARY_MATCH_${match.toUpperCase()}`;
}
