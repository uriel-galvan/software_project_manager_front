import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash } from '@/hooks/useHashRoute';
import type { ModelField, ModelSummary, ModuleRow } from '@/types/datamodel';
import {
  EMPTY_MODEL_FILTERS,
  UNASSIGNED_FILTER,
  dataRoute,
  fieldFlags,
  filterModels,
  foreignKeyFields,
  groupModelsByModule,
  hasActiveFilters,
  markdownFileName,
  moduleOptions,
  viewOf,
} from './datamodel';

const sales = { key: 'ventas', name: 'Ventas' };
const billing = { key: 'cobros', name: 'Cobros' };

function model(label: string, module: ModelSummary['module'], overrides: Partial<ModelSummary> = {}): ModelSummary {
  return { label, module, table: label.toLowerCase().replace('.', '_'), kind: 'concrete', in_code: true, field_count: 3, ...overrides };
}

const MODELS: ModelSummary[] = [
  model('ventas.Pedido', sales),
  model('cobros.Pago', billing),
  model('core.Log', null),
  model('ventas.Partida', sales),
  model('ventas.Viejo', sales, { in_code: false }),
];

describe('rutas del modelo de datos', () => {
  it('construye la ruta global y la de un módulo, con ida y vuelta por el hash', () => {
    const global = dataRoute('prod', 'helpdesk');
    expect(routeToHash(global)).toBe('/prod/services/helpdesk/data');
    expect(parseHash('#/prod/services/helpdesk/data')).toEqual(global);

    const module = dataRoute('dev', 'helpdesk', 'ventas');
    expect(routeToHash(module)).toBe('/dev/services/helpdesk/data/ventas');
    expect(parseHash('#/dev/services/helpdesk/data/ventas')).toEqual(module);
  });

  it('la vista de mapa viaja en ?vista= y vuelve a leerse', () => {
    const map = dataRoute('prod', 'helpdesk', undefined, 'mapa');
    expect(routeToHash(map)).toBe('/prod/services/helpdesk/data?vista=mapa');
    expect(parseHash('#/prod/services/helpdesk/data?vista=mapa')).toEqual(map);
    expect(viewOf(map.search)).toBe('mapa');
  });

  it('una vista desconocida o ausente es el diagrama del servicio', () => {
    expect(viewOf(undefined)).toBe('servicio');
    expect(viewOf('')).toBe('servicio');
    expect(viewOf('vista=otra')).toBe('servicio');
  });

  it('codifica la clave del módulo y tolera un % suelto en un hash pegado a mano', () => {
    expect(routeToHash(dataRoute('prod', 'a', 'x y'))).toBe('/prod/services/a/data/x%20y');
    expect(parseHash('#/prod/services/a/data/x%20y')).toMatchObject({ screen: 'dataModule', moduleKey: 'x y' });
    expect(parseHash('#/prod/services/a/data/100%')).toMatchObject({ screen: 'dataModule', moduleKey: '100%' });
  });

  it('no rompe las rutas vecinas de un servicio', () => {
    expect(parseHash('#/prod/services/a')).toEqual({ screen: 'service', env: 'prod', slug: 'a' });
    expect(parseHash('#/prod/services/a/guides')).toMatchObject({ screen: 'guides' });
  });

  it('nombra el archivo .md como el hub', () => {
    expect(markdownFileName('helpdesk', 'servicio')).toBe('datos-helpdesk.md');
    expect(markdownFileName('helpdesk', 'mapa')).toBe('datos-helpdesk-mapa.md');
    expect(markdownFileName('helpdesk', 'servicio', 'ventas')).toBe('datos-helpdesk-ventas.md');
  });
});

describe('agrupar modelos por módulo', () => {
  it('ordena los módulos por nombre y deja «sin módulo» al final, visible', () => {
    const groups = groupModelsByModule(MODELS);
    expect(groups.map((group) => group.module?.key ?? null)).toEqual(['cobros', 'ventas', null]);
    expect(groups[2]?.models.map((item) => item.label)).toEqual(['core.Log']);
  });

  it('ordena los modelos de cada grupo por label', () => {
    const sales = groupModelsByModule(MODELS).find((group) => group.module?.key === 'ventas');
    expect(sales?.models.map((item) => item.label)).toEqual(['ventas.Partida', 'ventas.Pedido', 'ventas.Viejo']);
  });

  it('no inventa el grupo «sin módulo» si todos tienen módulo, ni falla sin modelos', () => {
    expect(groupModelsByModule([model('a.A', sales)]).map((group) => group.module?.key)).toEqual(['ventas']);
    expect(groupModelsByModule([])).toEqual([]);
  });

  it('no muta la lista de entrada', () => {
    const copy = [...MODELS];
    groupModelsByModule(MODELS);
    expect(MODELS).toEqual(copy);
  });
});

describe('filtrar modelos', () => {
  const labels = (items: ModelSummary[]): string[] => items.map((item) => item.label);

  it('sin filtros deja todos y no hay filtros activos', () => {
    expect(filterModels(MODELS, EMPTY_MODEL_FILTERS)).toHaveLength(MODELS.length);
    expect(hasActiveFilters(EMPTY_MODEL_FILTERS)).toBe(false);
  });

  it('busca en label o tabla sin distinguir mayúsculas', () => {
    expect(labels(filterModels(MODELS, { ...EMPTY_MODEL_FILTERS, query: ' PEDIDO ' }))).toEqual(['ventas.Pedido']);
    expect(labels(filterModels(MODELS, { ...EMPTY_MODEL_FILTERS, query: 'cobros_pago' }))).toEqual(['cobros.Pago']);
  });

  it('filtra por módulo y por «sin módulo»', () => {
    expect(labels(filterModels(MODELS, { ...EMPTY_MODEL_FILTERS, module: 'cobros' }))).toEqual(['cobros.Pago']);
    expect(labels(filterModels(MODELS, { ...EMPTY_MODEL_FILTERS, module: UNASSIGNED_FILTER }))).toEqual(['core.Log']);
  });

  it('filtra por vigencia y combina los filtros', () => {
    expect(labels(filterModels(MODELS, { ...EMPTY_MODEL_FILTERS, inCode: false }))).toEqual(['ventas.Viejo']);
    expect(labels(filterModels(MODELS, { query: 'ventas', module: 'ventas', inCode: true }))).toEqual([
      'ventas.Pedido',
      'ventas.Partida',
    ]);
    expect(hasActiveFilters({ ...EMPTY_MODEL_FILTERS, inCode: true })).toBe(true);
  });
});

describe('módulos asignables', () => {
  it('lista los módulos curados sin duplicados, por nombre, y no ofrece «sin módulo»', () => {
    const rows: ModuleRow[] = [
      { module: sales, models: 2, outgoing: 0, incoming: 0 },
      { module: null, models: 1, outgoing: 0, incoming: 0 },
      { module: billing, models: 1, outgoing: 0, incoming: 0 },
      { module: sales, models: 2, outgoing: 0, incoming: 0 },
    ];
    expect(moduleOptions(rows)).toEqual([billing, sales]);
  });
});

describe('marcas de un campo', () => {
  const base: ModelField = {
    name: 'id', db_column: 'id', type: 'BigAutoField', pk: true, null: false, unique: true, index: false,
    max_length: null, default: null, choices: [], help: '', origin: 'a.A',
  };

  it('marca PK sin repetir UK, y FK/índice cuando corresponden', () => {
    expect(fieldFlags(base, new Set())).toEqual(['PK']);
    expect(fieldFlags({ ...base, pk: false, name: 'pedido', unique: true, index: true }, new Set(['pedido']))).toEqual([
      'FK',
      'UK',
      'INDEX',
    ]);
    expect(fieldFlags({ ...base, pk: false, unique: false }, new Set())).toEqual([]);
  });

  it('solo fk y o2o son claves foráneas', () => {
    const fks = foreignKeyFields([
      { field: 'a', kind: 'fk' },
      { field: 'b', kind: 'o2o' },
      { field: 'c', kind: 'm2m' },
      { field: 'd', kind: 'generic' },
    ]);
    expect([...fks]).toEqual(['a', 'b']);
  });
});
