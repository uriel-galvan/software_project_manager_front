import { describe, expect, it } from 'vitest';
import type { TraceSpanNode } from '@/types/diagnostics';
import { codeFamily, dropLabel, shortType, sortedCounts, spanDepths, totalOf, verdictTone } from './diagnostics';

function span(id: string, parent: string | null): TraceSpanNode {
  return {
    span: id, parent, kind: 'server', service: 's', operation: 'GET /x', started_at: '2026-12-29T00:00:00Z',
    duration_ms: 1, status: 200, error_type: null,
  };
}

describe('diagnostics', () => {
  it('acorta el tipo de excepción al nombre de la clase', () => {
    expect(shortType('requests.exceptions.ConnectTimeout')).toBe('ConnectTimeout');
    expect(shortType('Timeout')).toBe('Timeout');
    expect(shortType('')).toBe('');
  });

  it('ordena los contadores de mayor a menor y desempata por nombre', () => {
    expect(sortedCounts({ '404': 1, '503': 4, '500': 1 })).toEqual([['503', 4], ['404', 1], ['500', 1]]);
    expect(totalOf({ a: 2, b: 3 })).toBe(5);
  });

  it('distingue quién suele tener la culpa por la familia del código', () => {
    expect(codeFamily('404')).toBe('client');
    expect(codeFamily('503')).toBe('server');
    expect(codeFamily('302')).toBe('other');
  });

  it('solo pinta peligro lo que el hub pudo afirmar', () => {
    expect(verdictTone('ruptura')).toBe('danger');
    expect(verdictTone('corte')).toBe('danger');
    expect(verdictTone('no_concluyente')).toBe('neutral');
  });

  it('muestra la caída como porcentaje', () => {
    expect(dropLabel(1)).toBe('−100 %');
    expect(dropLabel(0.875)).toBe('−88 %');
  });

  it('calcula la profundidad de cada tramo según su padre, y 0 si el padre no se reportó', () => {
    const depths = spanDepths([span('a', null), span('b', 'a'), span('c', 'b'), span('d', 'huerfano')]);
    expect([depths.get('a'), depths.get('b'), depths.get('c'), depths.get('d')]).toEqual([0, 1, 2, 0]);
  });

  it('no se cuelga con datos que forman un ciclo', () => {
    const depths = spanDepths([span('a', 'b'), span('b', 'a')]);
    expect(depths.size).toBe(2);
  });
});
