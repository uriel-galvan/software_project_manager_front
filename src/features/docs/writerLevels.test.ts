import { describe, expect, it } from 'vitest';
import type { McpWriter } from '@/types/api';
import { levelsOf, splitLevels } from './WriterServiceLevels';

const writer = { services: ['billing'], read_services: ['stripe'] } as McpWriter;

describe('niveles de un escritor', () => {
  it('arranca con lo que el escritor ya tiene', () => {
    expect(levelsOf(writer)).toEqual({ billing: 'write', stripe: 'read' });
    expect(levelsOf(undefined)).toEqual({});
  });

  it('separa escritura y solo lectura, y descarta «sin acceso»', () => {
    expect(splitLevels({ b: 'write', a: 'write', s: 'read', x: 'none' })).toEqual({
      services: ['a', 'b'],
      read_services: ['s'],
    });
  });

  it('subir un servicio de lectura a escritura lo mueve de lista (nunca queda en las dos)', () => {
    const levels = { ...levelsOf(writer), stripe: 'write' as const };
    expect(splitLevels(levels)).toEqual({ services: ['billing', 'stripe'], read_services: [] });
  });
});
