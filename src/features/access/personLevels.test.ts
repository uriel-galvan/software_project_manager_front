import { describe, expect, it } from 'vitest';
import { isLevelChoice, sameLevels, toChoices, toLevels } from './personLevels';

describe('acceso por servicio de una persona', () => {
  it('arranca con lo que la persona ya tiene', () => {
    expect(toChoices({ billing: 'write' })).toEqual({ billing: 'write' });
    expect(toChoices(undefined)).toEqual({});
  });

  it('manda solo los servicios con acceso y descarta «sin acceso»', () => {
    expect(toLevels({ b: 'manage', a: 'read', x: 'none' })).toEqual({ a: 'read', b: 'manage' });
  });

  it('subir o bajar un nivel cambia el resultado; dejarlo igual, no', () => {
    expect(sameLevels({ a: 'read' }, { a: 'read', b: 'none' })).toBe(true);
    expect(sameLevels({ a: 'read' }, { a: 'write' })).toBe(false);
  });

  it('solo acepta los niveles que conoce', () => {
    expect(isLevelChoice('manage')).toBe(true);
    expect(isLevelChoice('dueña')).toBe(false);
  });
});
