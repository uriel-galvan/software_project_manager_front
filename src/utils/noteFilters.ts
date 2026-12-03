import type { NoteSummary } from '@/types/notes';

function normalize(value: string): string { return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

export function filterTechnicalNotes(notes: NoteSummary[], type: string, query: string): NoteSummary[] {
  const needle = normalize(query.trim());
  return notes.filter(note => {
    const kind = normalize(note.type);
    const matchesType = !type || (normalize(type) === 'modulo' ? ['modulo', 'module'].includes(kind) : note.type === type);
    return matchesType && (!needle || normalize(`${note.title} ${note.slug} ${note.module}`).includes(needle));
  });
}
