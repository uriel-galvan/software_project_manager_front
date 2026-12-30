/** Dependencias entre los módulos del código de un servicio (`apis/knowledge/code_graph_views.py` del hub). */
import { apiGet, apiSend } from './client';
import type { CodeCommunities, CodeCommunitiesWire } from '@/types/codeCommunities';
import type {
  CodeGraph, CodeGraphLevel, CodeGraphWire, CodeRole, CodeRoleOverride, ConsumerCoverage, ConsumerCoverageWire,
} from '@/types/codegraph';
import type { EdgeDetail, EdgeDetailWire } from '@/types/codeEdgeDetail';
import type { FlowDetail, FlowDetailWire, FlowOperations, FlowOperationsWire } from '@/types/codeFlow';
import type { ModuleOverview, ModuleOverviewWire, SymbolDetail, SymbolDetailWire, SymbolKind } from '@/types/codeModule';
import { communitiesFromWire } from '@/utils/codeCommunities';
import { edgeDetailFromWire } from '@/utils/codeEdgeDetail';
import { fromWire } from '@/utils/codeGraph';
import { flowFromWire, flowOperationsFromWire } from '@/utils/codeFlow';
import { moduleOverviewFromWire, symbolDetailFromWire } from '@/utils/codeModule';
import { coverageFromWire } from '@/utils/consumerCoverage';

export async function fetchCodeGraph(slug: string, level: CodeGraphLevel, signal?: AbortSignal): Promise<CodeGraph> {
  const params = level === 'subpackage' ? { level } : undefined;
  const wire = await apiGet<CodeGraphWire>(`/services/${encodeURIComponent(slug)}/code-graph/`, params, signal);
  return fromWire(wire);
}

/** Detalle de la dependencia `source → target`: veces, nombres, archivos y líneas, y el camino de vuelta. 404 si no existe. */
export async function fetchEdgeDetail(
  slug: string, source: string, target: string, level: CodeGraphLevel, signal?: AbortSignal,
): Promise<EdgeDetail | null> {
  const params = { source, target, ...(level === 'subpackage' ? { level } : {}) };
  const wire = await apiGet<EdgeDetailWire>(`/services/${encodeURIComponent(slug)}/code-graph/edge/`, params, signal);
  return edgeDetailFromWire(wire);
}

export interface ModuleQuery {
  kind?: SymbolKind | undefined;
  q?: string | undefined;
  offset?: number | undefined;
  limit?: number | undefined;
}

/** Los símbolos de un módulo (con filtros y páginas) y, si el hub no tiene el índice, por qué. `null` sin grafo publicado. */
export async function fetchModuleOverview(
  slug: string, unit: string, level: CodeGraphLevel, query: ModuleQuery, signal?: AbortSignal,
): Promise<ModuleOverview | null> {
  const params = {
    unit, ...(level === 'subpackage' ? { level } : {}), ...(query.kind ? { kind: query.kind } : {}),
    ...(query.q ? { q: query.q } : {}), ...(query.offset ? { offset: query.offset } : {}),
    ...(query.limit ? { limit: query.limit } : {}),
  };
  const wire = await apiGet<ModuleOverviewWire>(`/services/${encodeURIComponent(slug)}/code-graph/module/`, params, signal);
  return moduleOverviewFromWire(wire);
}

/** Un símbolo: su código, quién lo llama y a quién llama. 404 si el índice no lo tiene. */
export async function fetchSymbolDetail(
  slug: string, unit: string, file: string, qualname: string, level: CodeGraphLevel, signal?: AbortSignal,
): Promise<SymbolDetail | null> {
  const params = { unit, file, qualname, ...(level === 'subpackage' ? { level } : {}) };
  const wire = await apiGet<SymbolDetailWire>(`/services/${encodeURIComponent(slug)}/code-graph/symbol/`, params, signal);
  return symbolDetailFromWire(wire);
}

/** Los endpoints cuyo flujo se puede ver (con búsqueda y páginas). `null` sin grafo publicado; sin índice, la lista viene vacía y dice por qué. */
export async function fetchFlowOperations(
  slug: string, level: CodeGraphLevel, query: { q?: string | undefined; offset?: number | undefined; limit?: number | undefined },
  signal?: AbortSignal,
): Promise<FlowOperations | null> {
  const params = {
    ...(level === 'subpackage' ? { level } : {}), ...(query.q ? { q: query.q } : {}),
    ...(query.offset ? { offset: query.offset } : {}), ...(query.limit ? { limit: query.limit } : {}),
  };
  const wire = await apiGet<FlowOperationsWire>(`/services/${encodeURIComponent(slug)}/code-graph/flows/`, params, signal);
  return flowOperationsFromWire(wire);
}

/** El flujo de un endpoint (`MÉTODO ruta`): sus pasos en orden. 404 si ningún símbolo lo atiende. */
export async function fetchFlow(
  slug: string, operation: string, level: CodeGraphLevel, signal?: AbortSignal,
): Promise<FlowDetail | null> {
  const params = { operation, ...(level === 'subpackage' ? { level } : {}) };
  const wire = await apiGet<FlowDetailWire>(`/services/${encodeURIComponent(slug)}/code-graph/flow/`, params, signal);
  return flowFromWire(wire);
}

/** Grupos de módulos muy unidos (fase D): una sugerencia de por dónde partir el servicio, sin IA. */
export async function fetchCodeCommunities(
  slug: string, level: CodeGraphLevel, signal?: AbortSignal,
): Promise<CodeCommunities> {
  const params = level === 'subpackage' ? { level } : undefined;
  const wire = await apiGet<CodeCommunitiesWire>(
    `/services/${encodeURIComponent(slug)}/code-graph/communities/`, params, signal);
  return communitiesFromWire(wire);
}

/** Corrige a mano el papel de un módulo (AC-D5): quien escribe en el servicio o un administrador del hub. */
export function setUnitRole(slug: string, unit: string, role: CodeRole, reason: string): Promise<CodeRoleOverride> {
  return apiSend<CodeRoleOverride>('POST', `/services/${encodeURIComponent(slug)}/code-graph/roles/`,
    { unit, role, reason });
}

/** Quita la corrección: vuelve a valer el papel que decidió el analizador. */
export function clearUnitRole(slug: string, unit: string): Promise<{ unit: string; cleared: boolean }> {
  return apiSend<{ unit: string; cleared: boolean }>('DELETE',
    `/services/${encodeURIComponent(slug)}/code-graph/roles/`, { unit });
}

interface ConsumersWire {
  frontend_coverage: ConsumerCoverageWire | null;
}

/** Cobertura de los frontends que pueden llamar al backend; `null` si ninguno está registrado ni se declaró nada. */
export async function fetchConsumers(slug: string, signal?: AbortSignal): Promise<ConsumerCoverage | null> {
  const wire = await apiGet<ConsumersWire>(`/services/${encodeURIComponent(slug)}/consumers/`, undefined, signal);
  return coverageFromWire(wire.frontend_coverage);
}

/** Da por completa la lista de consumidores (I2): quien escribe en el servicio o un administrador del hub. */
export function declareConsumers(slug: string, reason: string): Promise<unknown> {
  return apiSend('POST', `/services/${encodeURIComponent(slug)}/consumers/`, { reason });
}

/** Retira la declaración: el hub vuelve a decir que la cobertura es parcial. */
export function retractConsumers(slug: string): Promise<unknown> {
  return apiSend('DELETE', `/services/${encodeURIComponent(slug)}/consumers/`);
}
