import { describe, expect, it } from 'vitest';
import { numberRefs, readNote, splitQuestions } from './noteReading';

const BODY = [
  '# Administrador global — permiso que no depende de ningun site',
  '',
  '> Responde a: ¿En que se diferencia? ¿Por que orgtree lo exige?',
  '',
  'Usuario con `site.admin.global` (ver [[site]]).',
  '',
  '## Como aparece',
  '',
  'Resuelve posiciones (apis/site_admin/services.py:44-65) y revisa el permiso (apis/site_admin/services.py:44-65).',
  'Se usa en (apis/orgtree/views.py:149-168; apis/titles/permissions.py:8-44) y en (otra cosa).',
].join('\n');

describe('readNote', () => {
  const term = readNote(BODY);

  it('saca el subtítulo del encabezado y quita el encabezado', () => {
    expect(term.lede).toBe('permiso que no depende de ningun site');
    expect(term.body).not.toContain('# Administrador global');
  });

  it('separa las preguntas de «Responde a»', () => {
    expect(term.questions).toEqual(['¿En que se diferencia?', '¿Por que orgtree lo exige?']);
    expect(term.body).not.toContain('Responde a');
  });

  it('numera las referencias de código sin repetir y deja los demás paréntesis', () => {
    expect(term.refs).toEqual(['apis/site_admin/services.py:44-65', 'apis/orgtree/views.py:149-168', 'apis/titles/permissions.py:8-44']);
    expect(term.body).toContain('posiciones[^1] y revisa el permiso[^1].');
    expect(term.body).toContain('Se usa en[^2][^3] y en (otra cosa).');
  });

  it('sin encabezado ni pregunta devuelve el cuerpo tal cual', () => {
    expect(readNote('Solo texto.')).toEqual({ lede: '', questions: [], refs: [], body: 'Solo texto.' });
  });
});

describe('helpers', () => {
  it('una pregunta sin signos cuenta como una', () => {
    expect(splitQuestions('cuando se usa')).toEqual(['cuando se usa']);
    expect(splitQuestions('')).toEqual([]);
  });
  it('un paréntesis con rutas mezcladas con texto no se toca', () => {
    expect(numberRefs('mira (apis/a.py:1 y algo)').refs).toEqual([]);
  });
});
