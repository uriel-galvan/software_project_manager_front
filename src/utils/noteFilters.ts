import type { NoteSummary } from '@/types/notes';

function normalize(value: string): string { return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

/** `module` y `modulo` son el mismo tipo según quién escribió la nota. */
function matchesType(kind: string, type: string): boolean {
  if (!type) return true;
  if (normalize(type) === 'modulo') return ['modulo', 'module'].includes(normalize(kind));
  return kind === type;
}

export function filterTechnicalNotes(notes: NoteSummary[], type: string, query: string): NoteSummary[] {
  const needle = normalize(query.trim());
  return notes.filter(note => {
    return matchesType(note.type, type) && (!needle || normalize(`${note.title} ${note.slug} ${note.module}`).includes(needle));
  });
}

interface OmittedInput {
  /** El hub cortó la lista que entregó. */
  truncated: boolean;
  type: string;
  query: string;
  /** Conteo por tipo del hub, sobre todo lo que cumple el filtro de servidor. */
  types: Record<string, number>;
  /** Notas del tipo que sí llegaron a este cliente. */
  matched: number;
}

/**
 * El hub corta la lista (300 notas) y el tipo se filtra aquí, no en el servidor. Si el conteo
 * por tipo dice que hay más notas de las que llegaron, faltan por el corte, no porque no existan.
 * Con búsqueda de texto no se puede saber cuántas faltan, así que no se afirma nada.
 */
export function notesOmittedByTruncation({ truncated, type, query, types, matched }: OmittedInput): number {
  if (!truncated || !type || query.trim()) return 0;
  const expected = Object.entries(types).reduce((sum, [kind, count]) => sum + (matchesType(kind, type) ? count : 0), 0);
  return Math.max(0, expected - matched);
}
