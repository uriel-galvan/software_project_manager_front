import { describe, expect, it } from 'vitest';

import { compactNumber, formatDate, percentage, relativeParts } from '@/utils/format';

describe('format', () => {
  it('compacta volúmenes y muestra guion sin dato', () => {
    expect(compactNumber(999)).toBe('999');
    expect(compactNumber(184203)).toBe('184.2k');
    expect(compactNumber(2_000_000)).toBe('2M');
    expect(compactNumber(null)).toBe('—');
  });

  it('formatea la fecha como dd/MM/yyyy y rechaza fechas inválidas', () => {
    expect(formatDate('2026-11-27T12:00:00')).toBe('27/11/2026');
    expect(formatDate('no-es-fecha')).toBe('—');
  });

  it('expresa la proporción como porcentaje', () => {
    expect(percentage(0.0234)).toBe('2.3 %');
    expect(percentage(Number.NaN)).toBe('—');
  });

  it('devuelve las piezas del tiempo relativo, no el texto', () => {
    const now = Date.parse('2026-11-27T12:00:00Z');
    expect(relativeParts('2026-11-27T11:30:00Z', now)).toEqual({ key: 'COMMON.REL_MINUTES', count: 30 });
    expect(relativeParts('2026-11-25T12:00:00Z', now)).toEqual({ key: 'COMMON.REL_DAYS', count: 2 });
    expect(relativeParts(null, now)).toEqual({ key: 'COMMON.REL_NEVER', count: 0 });
  });
});
