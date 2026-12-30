import { describe, expect, it } from 'vitest';
import type { FlowDetailWire, FlowOperationsWire, FlowStepWire } from '@/types/codeFlow';
import { flowAsText, flowFromWire, flowOperationsFromWire, parseOperationParam, type FlowTextLabels } from './codeFlow';

const LABELS: FlowTextLabels = {
  role: (role) => role.toUpperCase(),
  crosses: (module) => `entra a ${module}`,
  reads: (what) => `lee ${what}`,
  writes: (what) => `escribe ${what}`,
  cut: (cut) => `hay más abajo (${cut.reason}) en ${cut.file}:${cut.line}`,
  disclaimer: 'AVISO',
  noDescription: 'Sin descripción',
};

function step(partial: Partial<FlowStepWire> & Pick<FlowStepWire, 'index' | 'qualname'>): FlowStepWire {
  return {
    parent: null, depth: 0, file: 'a/views.py', module: 'apis.a', kind: 'function', line: 10, end_line: 14, signature: 'def f()',
    doc: '', snippet: 'def f():\n    pass', truncated: false, role: 'logica', crosses_module: false, call_line: null,
    call_file: null, call_count: null, repeats: 0, accesses: [], calls: { total: 2, resolved: 1, unresolved: 1 }, cut: null,
    ...partial,
  };
}

const WIRE: FlowDetailWire = {
  available: true, detail: { available: true, reason: null }, operation: 'GET /x/', description: 'Lista x',
  description_source: 'docstring', note: null,
  steps: [
    step({ index: 0, qualname: 'listar', role: 'entrada', doc: 'Lista.' }),
    step({
      index: 1, qualname: 'Factura.crear', parent: 0, depth: 1, file: 'b/models.py', module: 'apis.b', crosses_module: true,
      role: 'datos', call_line: 12, call_file: 'a/views.py', call_count: 1,
      accesses: [{ model: 'Factura', table: 'b_factura', op: 'write', line: 20, count: 1, call_file: 'b/models.py' }],
      cut: { reason: 'depth', more: 2, file: 'b/models.py', line: 30 },
    }),
  ],
  summary: {
    steps: 2, depth: 1, modules: ['apis.a', 'apis.b'], crossings: 1, reads: [], writes: [{ model: 'Factura', table: 'b_factura', steps: [1] }],
    roles: { entrada: 1, permiso: 0, datos: 1, salida: 0, logica: 0 }, cuts: [{ index: 1, reason: 'depth', more: 2, file: 'b/models.py', line: 30 }],
    unresolved_calls: 2,
  },
  limits: { max_depth: 3, max_steps: 50 },
};

describe('flowFromWire', () => {
  it('devuelve null si el servicio no tiene grafo', () => {
    expect(flowFromWire({ available: false })).toBeNull();
  });

  it('pasa del cable a la pantalla con los accesos, los cortes y los topes', () => {
    const flow = flowFromWire(WIRE);
    expect(flow?.steps).toHaveLength(2);
    expect(flow?.steps[1]).toMatchObject({ crossesModule: true, callFile: 'a/views.py', unresolved: 1, endLine: 14 });
    expect(flow?.steps[1]?.accesses[0]).toMatchObject({ op: 'write', table: 'b_factura', callFile: 'b/models.py' });
    expect(flow?.summary).toMatchObject({ crossings: 1, unresolvedCalls: 2, modules: ['apis.a', 'apis.b'] });
    expect([flow?.maxDepth, flow?.maxSteps]).toEqual([3, 50]);
  });

  it('sin índice no trae pasos y dice por qué', () => {
    const flow = flowFromWire({ available: true, detail: { available: false, reason: 'stale' }, operation: 'GET /x/' });
    expect(flow?.detail).toMatchObject({ isAvailable: false, reason: 'stale' });
    expect(flow?.steps).toEqual([]);
    expect(flow?.summary.steps).toBe(0);
  });
});

describe('flowOperationsFromWire', () => {
  it('null sin grafo; lista y paginado con grafo', () => {
    expect(flowOperationsFromWire({ available: false })).toBeNull();
    const wire: FlowOperationsWire = {
      available: true, detail: { available: true, reason: null }, total: 1, offset: 0, limit: 100,
      operations: [{ operation: 'GET /x/', method: 'GET', route: '/x/', file: 'a.py', qualname: 'f', module: 'apis.a', description: '', description_source: null, note: null }],
    };
    expect(flowOperationsFromWire(wire)?.operations[0]).toMatchObject({ operation: 'GET /x/', descriptionSource: null });
  });
});

describe('flowAsText', () => {
  const flow = flowFromWire(WIRE);

  it('lista los pasos numerados, con sangría por profundidad, cruces, datos y cortes', () => {
    const text = flowAsText(flow!, LABELS, false);
    const lines = text.split('\n');
    expect(lines[0]).toBe('GET /x/ — Lista x');
    expect(lines[1]).toBe('AVISO');
    expect(text).toContain('1. listar — a/views.py:10 · ENTRADA · apis.a');
    expect(text).toContain('   2. Factura.crear — b/models.py:10 · DATOS · entra a apis.b · escribe Factura (b_factura)');
    expect(text).toContain('↳ hay más abajo (depth) en b/models.py:30');
    expect(text).not.toContain('def f():');
  });

  it('con código agrega el fragmento de cada paso', () => {
    const text = flowAsText(flow!, LABELS, true);
    expect(text).toContain('def f():');
    expect(text.match(/def f\(\):/g)).toHaveLength(2);
  });

  it('sin descripción lo dice', () => {
    const bare = flowFromWire({ ...WIRE, description: '', description_source: null });
    expect(flowAsText(bare!, LABELS, false).split('\n')[0]).toBe('GET /x/ — Sin descripción');
  });
});

describe('parseOperationParam', () => {
  it('acepta MÉTODO ruta y descarta lo demás', () => {
    expect(parseOperationParam(' GET /x/ ')).toBe('GET /x/');
    for (const bad of [null, '', 'sin-espacio']) expect(parseOperationParam(bad)).toBeNull();
  });
});
