/**
 * Guías de uso: lectura, publicación y registro de frontends. Una función por ruta;
 * sin lógica de pantalla.
 */
import { apiGet, apiSend, apiUrl } from './client';
import type {
  FrontendInfo,
  FrontendInput,
  GuideDetail,
  GuideRevisionDetail,
  GuideStatus,
  GuideSummary,
  GuideTemplate,
  PublishInput,
} from '@/types/api';
import { GUIDES_LIST_LIMIT } from '@/utils/guidesIndex';

/** El tope del hub (`GuideQuerySerializer.limit`): una pantalla de servicio nunca pasa de aquí. */
const LIST_LIMIT = GUIDES_LIST_LIMIT;

interface GuidesPayload {
  guides: GuideSummary[];
}

interface TemplatesPayload {
  templates: GuideTemplate[];
}

export async function fetchGuides(
  service: string,
  status?: GuideStatus,
  signal?: AbortSignal,
): Promise<GuideSummary[]> {
  const payload = await apiGet<GuidesPayload>(
    '/guides/',
    { service, status, limit: LIST_LIMIT },
    signal,
  );
  return payload.guides;
}

/**
 * Todas las guías de los servicios que la persona puede ver (el hub no pide `service`), de la más
 * reciente a la más vieja y con el tope de `LIST_LIMIT`.
 */
export async function fetchAllGuides(signal?: AbortSignal): Promise<GuideSummary[]> {
  const payload = await apiGet<GuidesPayload>('/guides/', { limit: LIST_LIMIT }, signal);
  return payload.guides;
}

export function fetchGuide(id: number, signal?: AbortSignal): Promise<GuideDetail> {
  return apiGet<GuideDetail>(`/guides/${id}/`, undefined, signal);
}

export function fetchRevision(
  id: number,
  number: number,
  signal?: AbortSignal,
): Promise<GuideRevisionDetail> {
  return apiGet<GuideRevisionDetail>(`/guides/${id}/revisions/${number}/`, undefined, signal);
}

export async function fetchGuideTemplates(
  service: string,
  signal?: AbortSignal,
): Promise<GuideTemplate[]> {
  const payload = await apiGet<TemplatesPayload>('/guide-templates/', { service }, signal);
  return payload.templates;
}

export function publishGuide(id: number, input: PublishInput): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${id}/publish/`, { ...input });
}

export function discardDraft(id: number, comment: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${id}/discard-draft/`, { comment });
}

export function markObsolete(id: number, reason: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${id}/obsolete/`, { reason });
}

/** Reconfirma una guía pendiente: el cambio no altera lo que dice ni muestra (motivo de al menos 20 caracteres). */
export function confirmGuide(id: number, reason: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${id}/confirm/`, { reason });
}

/** Una persona marca pendiente una guía vigente, p. ej. para deshacer la reconfirmación de un agente. */
export function markGuidePending(id: number, reason: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${id}/mark-pending/`, { reason });
}

/** Enlace de descarga del PDF de la revisión publicada: el navegador lo baja con la cookie de sesión. */
export function guidePdfUrl(id: number): string {
  return apiUrl(`/guides/${id}/export/`, { format: 'pdf' });
}

export function fetchFrontend(service: string, signal?: AbortSignal): Promise<FrontendInfo> {
  return apiGet<FrontendInfo>(`/services/${service}/frontend/`, undefined, signal);
}

export function saveFrontend(service: string, input: FrontendInput): Promise<FrontendInfo> {
  return apiSend<FrontendInfo>('PUT', `/services/${service}/frontend/`, { ...input });
}
