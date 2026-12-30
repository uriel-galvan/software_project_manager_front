import { describe, expect, it } from 'vitest';
import type { ModuleOverviewWire, ModuleSymbolWire, SymbolDetailWire } from '@/types/codeModule';
import {
  moduleOverviewFromWire, parseSymbolParam, shortSymbolName, symbolAsText, symbolDetailFromWire, symbolFromWire,
  symbolParam, unresolvedCalls,
} from './codeModule';

const wireSymbol: ModuleSymbolWire = {
  file: 'a/views.py', qualname: 'Vista.post', kind: 'method', line: 10, end_line: 20, exposed: ['POST /x/'],
  signature: 'def post(self, request)', doc: 'Hace algo', calls_total: 4, calls_resolved: 3, callers: 2, callees: 3,
};

describe('moduleOverviewFromWire', () => {
  it('devuelve null si el servicio no tiene grafo', () => {
    expect(moduleOverviewFromWire({ available: false, unit: 'a' })).toBeNull();
  });

  it('pasa del cable a la pantalla y no inventa lo que falta', () => {
    const wire: ModuleOverviewWire = {
      available: true, unit: 'apis.a', commit: 'abc', info: { name: 'apis.a', label: 'a', files: 3, lines: 90, classes: 1 },
      detail: { available: true, reason: null, commit: 'abc' }, kinds: { method: 1 },
      symbols: { total: 1, offset: 0, limit: 100, rows: [wireSymbol] },
    };
    const overview = moduleOverviewFromWire(wire);
    expect(overview?.info).toMatchObject({ files: 3, lines: 90, classes: 1, functions: null, methods: null, role: null });
    expect(overview?.detail.isAvailable).toBe(true);
    expect(overview?.symbols.rows[0]).toMatchObject({ endLine: 20, callsTotal: 4, callsResolved: 3, callers: 2, callees: 3 });
  });

  it('sin detalle del índice lo marca como no publicado', () => {
    const overview = moduleOverviewFromWire({ available: true, unit: 'a' });
    expect(overview?.detail).toEqual({ isAvailable: false, reason: 'not_published', commit: null });
    expect(overview?.symbols.rows).toEqual([]);
  });
});

describe('symbolDetailFromWire', () => {
  it('trae los enlaces con el archivo donde está escrita la llamada', () => {
    const wire: SymbolDetailWire = {
      available: true, detail: { available: true, reason: null, commit: 'abc' },
      symbol: { ...wireSymbol, unit: 'apis.a', module: 'a', decorators: ['@x'], snippet: 'def post(): ...', truncated: false, has_snippet: true },
      callers: [], callers_total: 0,
      callees: [{
        file: 'b.py', qualname: 'f', unit: 'apis.b', module: 'b', kind: 'function', doc: '', crosses_module: true,
        count: 2, call_file: 'a/views.py', line: 12, lines: [12, 14],
      }],
      callees_total: 1, calls: { total: 4, resolved: 3, unresolved: 1 },
    };
    const detail = symbolDetailFromWire(wire);
    expect(detail?.symbol?.hasSnippet).toBe(true);
    expect(detail?.callees[0]).toMatchObject({ callFile: 'a/views.py', crossesModule: true, lines: [12, 14] });
    expect(detail?.calls.unresolved).toBe(1);
  });

  it('null si no hay grafo; símbolo nulo si el hub no lo encontró', () => {
    expect(symbolDetailFromWire({ available: false })).toBeNull();
    expect(symbolDetailFromWire({ available: true })?.symbol).toBeNull();
  });
});

describe('símbolos en la URL', () => {
  it('ida y vuelta de sym=archivo::Nombre', () => {
    expect(parseSymbolParam(symbolParam('a/b.py', 'C.m'))).toEqual(['a/b.py', 'C.m']);
  });

  it('lo que no tiene la forma se ignora', () => {
    for (const bad of [null, '', 'sin-separador', '::nombre', 'archivo::']) expect(parseSymbolParam(bad)).toBeNull();
  });

  it('un nombre con :: dentro conserva el resto', () => {
    expect(parseSymbolParam('a.py::X::y')).toEqual(['a.py', 'X::y']);
  });
});

describe('ayudas de símbolo', () => {
  it('unresolvedCalls resta o dice que no lo sabe (índice v1)', () => {
    expect(unresolvedCalls(symbolFromWire(wireSymbol))).toBe(1);
    expect(unresolvedCalls({ callsTotal: null, callsResolved: null })).toBeNull();
  });

  it('shortSymbolName toma lo que va tras el último punto', () => {
    expect(shortSymbolName('Vista.post')).toBe('post');
    expect(shortSymbolName('funcion')).toBe('funcion');
  });

  it('symbolAsText lleva ubicación y fragmento, sin espacio sobrante', () => {
    expect(symbolAsText('a.py', 3, 'f', 'def f(): ...\n')).toBe('a.py:3 f\n\ndef f(): ...');
  });
});
