/** Lógica pura de la pantalla de hallazgos: permisos, enlaces a la ref y actualización local tras un cambio. */
import { canDocumentService, isHubAdmin } from '@/utils/permissions';
import type { Environment, Me } from '@/types/api';
import type { Route } from '@/types/ui';
import type {
  Finding,
  FindingCounts,
  FindingStatus,
  FindingsFilters,
  FindingsPage,
  FindingsQuery,
  FindingsView,
} from '@/types/findings';

export const FINDINGS_PAGE_SIZE = 50;

export const FINDING_STATUSES: readonly FindingStatus[] = ['open', 'addressed', 'dismissed'];

/** Cambiar el estado pide escritura sobre el servicio; los del pipeline sin servicio, ser administradora. */
export function canChangeFinding(me: Me | null, finding: Pick<Finding, 'service'>): boolean {
  if (!me?.authenticated) return false;
  if (finding.service === null) return isHubAdmin(me);
  return isHubAdmin(me) || canDocumentService(me, finding.service);
}

/** Primera página de un filtro nuevo, ya en la forma que pinta el panel. */
export function viewFromPage(page: FindingsPage): FindingsView {
  return { findings: page.findings, counts: page.counts, nextOffset: page.next_offset, kinds: page.kinds };
}

/** Suma otra página a lo acumulado sin repetir filas; los conteos y el cursor son los de la última respuesta. */
export function appendPage(view: FindingsView, page: FindingsPage): FindingsView {
  const known = new Set(view.findings.map((finding) => finding.id));
  return {
    findings: [...view.findings, ...page.findings.filter((finding) => !known.has(finding.id))],
    counts: page.counts,
    nextOffset: page.next_offset,
    kinds: page.kinds.length > 0 ? page.kinds : view.kinds,
  };
}

function shiftCounts(counts: FindingCounts, from: FindingStatus, to: FindingStatus): FindingCounts {
  if (from === to) return counts;
  return { ...counts, [from]: Math.max(0, counts[from] - 1), [to]: counts[to] + 1 };
}

/**
 * Aplica el hallazgo devuelto por el PATCH: pasa el conteo del estado viejo al nuevo y, si la lista está
 * filtrada por estado y la fila ya no cumple, la quita; si no, la reemplaza en su lugar.
 */
export function applyStatusChange(
  view: FindingsView,
  updated: Finding,
  statusFilter: FindingStatus | undefined,
): FindingsView {
  const previous = view.findings.find((finding) => finding.id === updated.id);
  if (!previous) return view;
  const counts = shiftCounts(view.counts, previous.status, updated.status);
  const leaves = statusFilter !== undefined && updated.status !== statusFilter;
  const findings = leaves
    ? view.findings.filter((finding) => finding.id !== updated.id)
    : view.findings.map((finding) => (finding.id === updated.id ? updated : finding));
  return { ...view, findings, counts };
}

/** Las acciones de una fila según su estado actual. */
export function nextStatuses(status: FindingStatus): readonly FindingStatus[] {
  return status === 'open' ? ['addressed', 'dismissed'] : ['open'];
}

/** A dónde lleva una `ref`: una nota (`nota:servicio/archivo`) o un endpoint por id (`endpoint:123`). */
export function refRoute(ref: string, service: string | null, env: Environment): Route | null {
  if (ref.startsWith('nota:')) {
    const noteSlug = ref.slice('nota:'.length).trim();
    return noteSlug ? { screen: 'note', env, noteSlug } : null;
  }
  const endpoint = /^endpoint:(\d+)$/.exec(ref.trim());
  if (endpoint && service) {
    return { screen: 'endpoint', env, slug: service, endpointId: Number(endpoint[1]) };
  }
  return null;
}

/** Filtros de pantalla → parámetros del hub (lo vacío no se manda). */
export function findingsQuery(filters: FindingsFilters, offset = 0, limit = FINDINGS_PAGE_SIZE): FindingsQuery {
  return {
    service: filters.service || undefined,
    status: filters.status,
    origin: filters.origin || undefined,
    kind: filters.kind || undefined,
    q: filters.q.trim() || undefined,
    limit,
    offset,
  };
}
