import { describe, expect, it } from 'vitest';
import { parseScreen } from '../ExplorerScreens';
import { MODULE_TABS, parseModuleTab } from './ModuleTabs';
import { neighbourhoodLayout } from './ModuleNeighbourhood';

describe('pantalla y pestaña en la URL', () => {
  it('parseScreen cae al mapa con valores raros', () => {
    expect(parseScreen('modules')).toBe('modules');
    expect(parseScreen('flows')).toBe('flows');
    for (const bad of [null, '', 'map', 'otra']) expect(parseScreen(bad)).toBe('map');
  });

  it('parseModuleTab cae a símbolos', () => {
    for (const tab of MODULE_TABS) expect(parseModuleTab(tab)).toBe(tab);
    for (const bad of [null, '', 'xyz']) expect(parseModuleTab(bad)).toBe('symbols');
  });
});

describe('neighbourhoodLayout', () => {
  const width = (name: string): number => name.length * 10;

  it('pone quién lo usa a la izquierda, el módulo al centro y sus dependencias a la derecha', () => {
    const pos = neighbourhoodLayout('c', ['a', 'b'], ['d'], width);
    expect(pos.a?.x).toBe(0);
    expect(pos.b?.x).toBe(0);
    expect(pos.c?.x).toBeGreaterThan(pos.a?.x ?? 0);
    expect(pos.d?.x).toBeGreaterThan(pos.c?.x ?? 0);
  });

  it('centra en vertical la columna más corta', () => {
    const pos = neighbourhoodLayout('c', ['a', 'b', 'e'], ['d'], width);
    expect(pos.d?.y).toBe(pos.b?.y);
    expect(pos.a?.y).toBeLessThan(pos.b?.y ?? 0);
  });

  it('sin vecinos deja solo el módulo', () => {
    expect(Object.keys(neighbourhoodLayout('c', [], [], width))).toEqual(['c']);
  });
});
