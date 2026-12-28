import { describe, expect, it } from 'vitest';
import type { FrontCall } from '@/types/frontcalls';
import { backendModuleUsage, filterCalls, groupByBackendUnit, percent, shortUnit } from './frontCalls';

const cell = (front_unit: string, backend: string, backend_unit: string, calls: number, endpoints = calls) => ({
  front_unit, backend, backend_unit, calls, endpoints,
});

function call(overrides: Partial<FrontCall>): FrontCall {
  return {
    id: 1, unit: 'src/app/Apps/Vales', file: 'a.ts', line: 1, occurrences: 1, method: 'GET', client: 'httpclient',
    url: '/x/', host: '', expression: 'x', target: null, retired_at: null, ...overrides,
  };
}

describe('backendModuleUsage', () => {
  it('agrupa por módulo del backend y pone primero los que usan varios módulos del front', () => {
    const rows = backendModuleUsage([
      cell('src/app/Apps/Vales', 'apps', 'apis.vales', 20),
      cell('src/app/Indicadores', 'calidad', 'apis.documents', 3),
      cell('src/app/GestionDocumental', 'calidad', 'apis.documents', 40),
      cell('src/app/Indicadores', 'calidad', 'apis.documents', 2, 1),
    ]);
    expect(rows.map((r) => `${r.backend}/${r.backendUnit}`)).toEqual(['calidad/apis.documents', 'apps/apis.vales']);
    expect(rows[0].calls).toBe(45);
    expect(rows[0].frontUnits).toEqual([
      { unit: 'src/app/GestionDocumental', calls: 40 },
      { unit: 'src/app/Indicadores', calls: 5 },
    ]);
  });
});

describe('shortUnit', () => {
  it('quita la raíz más larga que le corresponde', () => {
    expect(shortUnit('src/app/Apps/Vales', ['src/app', 'src'])).toBe('Apps/Vales');
    expect(shortUnit('src/environments', ['src/app', 'src'])).toBe('environments');
    expect(shortUnit('src', ['src/app', 'src'])).toBe('src');
  });
});

describe('filterCalls', () => {
  const target = { service: 'apps', method: 'GET', shape: '/x', endpoint_id: 1, in_catalog: true, backend_unit: '', match_mode: 'shape' as const };
  const calls = [
    call({ id: 1, target }),
    call({ id: 2, target: { ...target, in_catalog: false } }),
    call({ id: 3 }),
    call({ id: 4, url: '' }),
    call({ id: 5, unit: 'otro', target }),
  ];
  it('filtra por estado y por módulo', () => {
    expect(filterCalls(calls, null, 'matched').map((c) => c.id)).toEqual([1, 2, 5]);
    expect(filterCalls(calls, null, 'unmatched').map((c) => c.id)).toEqual([3]);
    expect(filterCalls(calls, null, 'unresolved').map((c) => c.id)).toEqual([4]);
    expect(filterCalls(calls, null, 'not_in_catalog').map((c) => c.id)).toEqual([2]);
    expect(filterCalls(calls, 'otro', 'all').map((c) => c.id)).toEqual([5]);
  });
});

it('percent no divide entre cero', () => {
  expect(percent(1, 3)).toBe(33);
  expect(percent(0, 0)).toBe(0);
});

describe('groupByBackendUnit', () => {
  const endpoint = (shape: string, backend_unit: string, fronts: string[]) => ({
    method: 'GET', shape, endpoint_id: null, in_catalog: true, backend_unit,
    fronts: fronts.map((service) => ({ service, calls: 1, units: ['u'] })),
  });
  it('agrupa por módulo del backend, los más grandes primero, con sus frontends', () => {
    const groups = groupByBackendUnit([
      endpoint('/a', 'apis.vales', ['apps_front']),
      endpoint('/b', 'apis.documents', ['apps_front']),
      endpoint('/c', 'apis.documents', ['hd_ps', 'apps_front']),
    ]);
    expect(groups.map((g) => [g.unit, g.endpoints.length, g.fronts])).toEqual([
      ['apis.documents', 2, ['apps_front', 'hd_ps']],
      ['apis.vales', 1, ['apps_front']],
    ]);
  });
});
