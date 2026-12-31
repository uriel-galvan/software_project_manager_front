/**
 * Modelo de datos relacional de un servicio (`apis/knowledge/datamodel_views.py` del hub).
 * El diagrama Mermaid solo viaja en el markdown (`formato=md`); las tablas salen del JSON.
 */
import { apiGet, apiGetText, apiSend } from './client';
import type {
  AssignModuleResult,
  DataView,
  LinkEvidence,
  MapDocument,
  ModelDetail,
  ModelRealTables,
  ModuleDocument,
  ServiceDocument,
} from '@/types/datamodel';

const service = (slug: string): string => `/services/${encodeURIComponent(slug)}`;

/** Entorno vacío = sin limitar: el hub cuenta los endpoints de todos los entornos. */
interface Scope {
  environment?: string;
}

export function fetchServiceDocument(slug: string, scope: Scope, signal?: AbortSignal): Promise<ServiceDocument> {
  return apiGet<ServiceDocument>(`${service(slug)}/data-model/`, { vista: 'servicio', ...scope }, signal);
}

export function fetchMapDocument(slug: string, scope: Scope, signal?: AbortSignal): Promise<MapDocument> {
  return apiGet<MapDocument>(`${service(slug)}/data-model/`, { vista: 'mapa', ...scope }, signal);
}

export function fetchModuleDocument(
  slug: string,
  moduleKey: string,
  scope: Scope,
  signal?: AbortSignal,
): Promise<ModuleDocument> {
  return apiGet<ModuleDocument>(
    `${service(slug)}/modules/${encodeURIComponent(moduleKey)}/data-model/`, { ...scope }, signal,
  );
}

/** El documento Markdown (con el diagrama Mermaid) del nivel global o, con `moduleKey`, de un módulo. */
export function fetchDataMarkdown(
  slug: string,
  view: DataView,
  moduleKey: string | undefined,
  scope: Scope,
  signal?: AbortSignal,
): Promise<string> {
  if (moduleKey) {
    return apiGetText(
      `${service(slug)}/modules/${encodeURIComponent(moduleKey)}/data-model/`, { formato: 'md', ...scope }, signal,
    );
  }
  return apiGetText(`${service(slug)}/data-model/`, { vista: view, formato: 'md', ...scope }, signal);
}

export function fetchModelDetail(slug: string, label: string, signal?: AbortSignal): Promise<ModelDetail> {
  return apiGet<ModelDetail>(`${service(slug)}/models/${encodeURIComponent(label)}/`, undefined, signal);
}

/** La tabla del modelo en las bases reales capturadas, con lo que difiere del código. */
export function fetchModelReal(slug: string, label: string, signal?: AbortSignal): Promise<ModelRealTables> {
  return apiGet<ModelRealTables>(`${service(slug)}/models/${encodeURIComponent(label)}/real/`, undefined, signal);
}

/** Asigna el módulo de un modelo, o lo quita con `null`. Exige `SERVICE.DOCUMENT` sobre el servicio. */
export function assignModelModule(
  slug: string,
  label: string,
  moduleKey: string | null,
): Promise<AssignModuleResult> {
  return apiSend<AssignModuleResult>('PATCH', `${service(slug)}/models/${encodeURIComponent(label)}/module/`, {
    module: moduleKey,
  });
}

/** Los extremos son la clave de un módulo, `service:<slug>` o `-` (sin módulo). */
export function fetchLinkEvidence(
  slug: string, source: string, target: string, scope: Scope, signal?: AbortSignal,
): Promise<LinkEvidence> {
  return apiGet<LinkEvidence>(`${service(slug)}/data-model/link/`, { source, target, ...scope }, signal);
}
