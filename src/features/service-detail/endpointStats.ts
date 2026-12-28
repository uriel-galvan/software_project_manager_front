import { isDocumented } from '@/hooks/useEndpointMarks';
import type { EndpointSummary } from '@/types/api';

export interface EndpointStats {
  /** Cuántos endpoints usan cada verbo, sin aplicar filtros. */
  methodCounts: Record<string, number>;
  undocumentedCount: number;
  deprecatedCount: number;
}

/** Cifras del catálogo de endpoints de un servicio, tal como están registrados (sin filtros). */
export function endpointStats(endpoints: readonly EndpointSummary[]): EndpointStats {
  const methodCounts: Record<string, number> = {};
  let undocumentedCount = 0;
  let deprecatedCount = 0;
  for (const endpoint of endpoints) {
    methodCounts[endpoint.regd3_method] = (methodCounts[endpoint.regd3_method] ?? 0) + 1;
    if (!isDocumented(endpoint)) undocumentedCount += 1;
    if (endpoint.regd3_isdeprecated) deprecatedCount += 1;
  }
  return { methodCounts, undocumentedCount, deprecatedCount };
}
