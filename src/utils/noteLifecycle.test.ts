import { describe, expect, it } from 'vitest';
import type { NoteLifecycle } from '@/types/notes';
import {
  asksForReplacement,
  availableActions,
  defaultCompareVersion,
  diffLineKind,
  isDestructive,
} from './noteLifecycle';

const live: NoteLifecycle = { state: 'vigente', has_proposal: false, state_history: [] };

describe('availableActions', () => {
  it('ofrece nada sin el bloque del hub (hub anterior)', () => {
    expect(availableActions(undefined, 'confirmada')).toEqual([]);
  });

  it('una vigente se confirma o se retira', () => {
    expect(availableActions(live, 'por-confirmar')).toEqual(['confirmar', 'retirar']);
    expect(availableActions(live, 'confirmada')).toEqual(['por-confirmar', 'retirar']);
  });

  it('con propuesta del pipeline, se acepta o se rechaza', () => {
    expect(availableActions({ ...live, has_proposal: true }, 'confirmada')).toEqual([
      'por-confirmar', 'aceptar-propuesta', 'rechazar-propuesta', 'retirar',
    ]);
  });

  it('una nota de endpoint o de módulo además se invalida', () => {
    expect(availableActions(live, 'confirmada', 'endpoint')).toEqual(['por-confirmar', 'invalidar', 'retirar']);
    expect(availableActions(live, 'confirmada', 'glosario')).toEqual(['por-confirmar', 'retirar']);
  });

  it('retirada u obsoleta solo se restaura', () => {
    expect(availableActions({ ...live, state: 'retirada' }, 'confirmada')).toEqual(['restaurar']);
    expect(availableActions({ ...live, state: 'obsoleta' }, 'confirmada')).toEqual(['restaurar']);
  });
});

describe('acciones', () => {
  it('solo retirar pide la nota que la reemplaza', () => {
    expect(asksForReplacement('retirar')).toBe(true);
    expect(asksForReplacement('restaurar')).toBe(false);
  });

  it('retirar y rechazar son destructivas', () => {
    expect(isDestructive('retirar')).toBe(true);
    expect(isDestructive('rechazar-propuesta')).toBe(true);
    expect(isDestructive('confirmar')).toBe(false);
  });
});

describe('diff', () => {
  it('clasifica las líneas del diff unificado', () => {
    expect(['--- v1', '+++ v2', '@@ -1 +1 @@', '+nuevo', '-viejo', ' igual'].map(diffLineKind)).toEqual([
      'file', 'file', 'hunk', 'add', 'remove', 'context',
    ]);
  });

  it('compara por omisión con la versión anterior', () => {
    expect(defaultCompareVersion(3)).toBe(2);
    expect(defaultCompareVersion(1)).toBeNull();
    expect(defaultCompareVersion(null)).toBeNull();
  });
});
