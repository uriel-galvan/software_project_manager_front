/** Cobertura de los frontends de un backend, del cable del hub al modelo de la pantalla (I2). */
import type { ConsumerCoverage, ConsumerCoverageWire } from '@/types/codegraph';

export function coverageFromWire(wire: ConsumerCoverageWire | null): ConsumerCoverage | null {
  if (!wire) return null;
  return {
    analyzed: wire.analyzed,
    notAnalyzed: wire.not_analyzed,
    coverage: wire.coverage,
    reason: wire.reason ?? null,
    declaration: wire.declaration ?? null,
  };
}
