import { describe, expect, it } from 'vitest';
import type { EdgeDetailWire, EdgeDirectionWire } from '@/types/codeEdgeDetail';
import { directionFromWire, edgeDetailFromWire, groupSamples, splitSample } from './codeEdgeDetail';

const DIRECTION: EdgeDirectionWire = {
  edge: {
    source: 'a', target: 'b', imports: 3, deferred: 1, relations: 2, migrations: 0, files: 2, samples_omitted: 0,
    symbols: [{ name: 'models.X', count: 2 }], symbols_total: 4,
  },
  detail: {
    available: true, reason: null, commit: 'abcdef', sites_total: 3, sites_omitted: 1,
    files: [{
      file: 'a/views.py',
      imports: [{
        line: 3, end_line: 3, names: ['X'], text: 'from b.models import X', deferred: false, container: 'Vista.get',
        uses: [{ name: 'X', symbol: 'Vista.get', line: 9, count: 2 }], uses_omitted: 0, unresolved: [],
      }],
    }],
  },
  samples: ['a/views.py:3'],
};

describe('detalle de una dependencia', () => {
  it('pasa del cable (snake_case) a camelCase sin perder nada', () => {
    const direction = directionFromWire(DIRECTION);
    expect(direction).toMatchObject({ source: 'a', target: 'b', imports: 3, files: 2, symbolsTotal: 4 });
    expect(direction.detail).toMatchObject({ isAvailable: true, sitesTotal: 3, sitesOmitted: 1, commit: 'abcdef' });
    const site = direction.detail.files[0]?.imports[0];
    expect(site).toMatchObject({ endLine: 3, isDeferred: false, container: 'Vista.get', usesOmitted: 0 });
    expect(site?.uses[0]).toEqual({ name: 'X', symbol: 'Vista.get', line: 9, count: 2 });
  });

  it('sin muestras en el cable, la lista queda vacía', () => {
    const { samples: _omit, ...wire } = DIRECTION;
    expect(directionFromWire(wire).samples).toEqual([]);
  });

  it('un servicio sin grafo publicado no tiene detalle (null)', () => {
    expect(edgeDetailFromWire({ ...DIRECTION, available: false })).toBeNull();
  });

  it('trae el camino de vuelta, con o sin dependencia directa', () => {
    const wire: EdgeDetailWire = {
      ...DIRECTION, available: true, commit: 'abc',
      back: { exists: true, path: ['b', 'c', 'a'], hops: [{ source: 'b', target: 'c', imports: 1 }, { source: 'c', target: 'a', imports: null }], direct: null },
    };
    const detail = edgeDetailFromWire(wire);
    expect(detail?.back.exists).toBe(true);
    expect(detail?.back.hops).toHaveLength(2);
    expect(detail?.back.direct).toBeNull();
    const direct = edgeDetailFromWire({ ...wire, back: { ...wire.back!, direct: DIRECTION } });
    expect(direct?.back.direct?.source).toBe('a');
  });

  it('un motivo de «sin detalle» llega tal cual', () => {
    const wire = { ...DIRECTION, detail: { ...DIRECTION.detail, available: false, reason: 'stale' as const, files: [] } };
    expect(directionFromWire(wire).detail).toMatchObject({ isAvailable: false, reason: 'stale' });
  });
});

describe('ubicaciones archivo:línea', () => {
  it('separa archivo y línea; lo que no tiene línea queda sin ella', () => {
    expect(splitSample('apis/x/views.py:42')).toEqual(['apis/x/views.py', 42]);
    expect(splitSample('apis/x/views.py')).toEqual(['apis/x/views.py', null]);
    expect(splitSample('C:/repo/x.py:7')).toEqual(['C:/repo/x.py', 7]);
  });

  it('agrupa por archivo y ordena las líneas', () => {
    expect(groupSamples(['b.py:9', 'a.py:3', 'b.py:2', 'c.py'])).toEqual([
      { file: 'b.py', lines: [2, 9] }, { file: 'a.py', lines: [3] }, { file: 'c.py', lines: [] },
    ]);
  });
});
