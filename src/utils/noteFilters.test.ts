import { describe, expect, it } from 'vitest';
import { filterTechnicalNotes, notesOmittedByTruncation } from './noteFilters';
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

describe('notas que el hub no entregó por truncar la lista', () => {
  const types = { endpoint: 338, modulo: 2, glosario: 21 };

  it('detecta módulos que el hub declara pero no entregó (0 de 2)', () => {
    expect(notesOmittedByTruncation({ truncated: true, type: 'modulo', query: '', types, matched: 0 })).toBe(2);
  });

  it('cuenta solo las que faltan si llegó una parte', () => {
    expect(notesOmittedByTruncation({ truncated: true, type: 'modulo', query: '', types, matched: 1 })).toBe(1);
  });

  it('acepta `module` como alias de `modulo` al comparar con el conteo', () => {
    expect(notesOmittedByTruncation({ truncated: true, type: 'modulo', query: '', types: { module: 2 }, matched: 0 })).toBe(2);
  });

  it('sin truncado o con búsqueda de texto no afirma nada', () => {
    expect(notesOmittedByTruncation({ truncated: false, type: 'modulo', query: '', types, matched: 0 })).toBe(0);
    expect(notesOmittedByTruncation({ truncated: true, type: 'modulo', query: 'atencion', types, matched: 0 })).toBe(0);
  });

  it('nunca devuelve negativos', () => {
    expect(notesOmittedByTruncation({ truncated: true, type: 'modulo', query: '', types, matched: 5 })).toBe(0);
  });
});
