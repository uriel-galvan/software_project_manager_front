/** Dependencias entre los módulos del código de un servicio (`apis/knowledge/code_graph_views.py` del hub). */
import { apiGet, apiSend } from './client';
import type { CodeCommunities, CodeCommunitiesWire } from '@/types/codeCommunities';
import type {
  CodeGraph, CodeGraphLevel, CodeGraphWire, CodeRole, CodeRoleOverride, ConsumerCoverage, ConsumerCoverageWire,
} from '@/types/codegraph';
import { communitiesFromWire } from '@/utils/codeCommunities';
import { fromWire } from '@/utils/codeGraph';
import { coverageFromWire } from '@/utils/consumerCoverage';

export async function fetchCodeGraph(slug: string, level: CodeGraphLevel, signal?: AbortSignal): Promise<CodeGraph> {
  const params = level === 'subpackage' ? { level } : undefined;
  const wire = await apiGet<CodeGraphWire>(`/services/${encodeURIComponent(slug)}/code-graph/`, params, signal);
  return fromWire(wire);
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
