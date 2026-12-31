import { describe, expect, it } from 'vitest';
import { selectionFilters, selectionFromParam, selectionToParam } from './linkSelection';

describe('linkSelection', () => {
  it('ida y vuelta por la URL', () => {
    for (const value of ['center', 'in:billing', 'out:crm']) {
      expect(selectionToParam(selectionFromParam(value))).toBe(value);
    }
    expect(selectionFromParam('raro:x')).toBeNull();
    expect(selectionFromParam(null)).toBeNull();
    expect(selectionToParam(null)).toBeUndefined();
  });

  it('cada selección pide el sentido que le toca', () => {
    expect(selectionFilters({ kind: 'in', slug: 'a' }, 'me')).toEqual([{ titleKey: '', source: 'a', target: 'me' }]);
    expect(selectionFilters({ kind: 'out', slug: 'b' }, 'me')).toEqual([{ titleKey: '', source: 'me', target: 'b' }]);
    expect(selectionFilters({ kind: 'center' }, 'me')).toHaveLength(2);
  });
});
