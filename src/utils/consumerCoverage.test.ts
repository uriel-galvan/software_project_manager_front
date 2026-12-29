import { describe, expect, it } from 'vitest';
import { coverageFromWire } from './consumerCoverage';

describe('coverageFromWire', () => {
  it('sin cobertura que medir no devuelve nada', () => {
    expect(coverageFromWire(null)).toBeNull();
  });

  it('una cobertura parcial trae el motivo y no trae declaración', () => {
    const coverage = coverageFromWire({ analyzed: ['apps_front'], not_analyzed: [], coverage: 'partial', reason: 'no_declaration' });
    expect(coverage).toEqual({
      analyzed: ['apps_front'], notAnalyzed: [], coverage: 'partial', reason: 'no_declaration', declaration: null,
    });
  });

  it('una cobertura completa trae quién la declaró y ningún motivo', () => {
    const declaration = { by: 'ana', at: '2026-12-29T10:00:00Z', reason: 'revisé el catálogo', consumers: ['apps_front'], valid: true };
    const coverage = coverageFromWire({ analyzed: ['apps_front'], not_analyzed: [], coverage: 'full', declaration });
    expect(coverage?.reason).toBeNull();
    expect(coverage?.declaration).toEqual(declaration);
  });
});
