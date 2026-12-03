import { describe, expect, it } from 'vitest';
import { filterTechnicalNotes } from './noteFilters';
import type { NoteSummary } from '@/types/notes';

const base = { service: 'helpdesk', module: 'tickets', status: '', obsolete: false, reviewed: false, updated_at: '' };
const notes: NoteSummary[] = [
  { ...base, slug: 'modulo', title: 'Atención', type: 'modulo' },
  { ...base, slug: 'endpoint', title: 'Consulta', type: 'endpoint' },
  { ...base, slug: 'unknown', title: 'Otro tipo', type: 'especial' },
];
describe('filtros de documentación técnica', () => {
  it('módulos no mezcla endpoints y busca sin depender de acentos', () => {
    expect(filterTechnicalNotes(notes, 'modulo', 'atencion').map(note => note.slug)).toEqual(['modulo']);
    expect(filterTechnicalNotes(notes, 'modulo', 'Consulta')).toEqual([]);
  });
  it('la vista general conserva tipos desconocidos y notas sin servicio', () => {
    expect(filterTechnicalNotes([...notes, { ...notes[2], slug: 'unassigned', service: null }], '', '')).toHaveLength(4);
  });
});
