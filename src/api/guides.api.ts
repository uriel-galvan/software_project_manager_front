/**
 * Guías de uso, plantillas y ficha de frontend. Una función por ruta del hub;
 * sin lógica de pantalla. Los listados llegan envueltos (`{guides: [...]}`) y
 * aquí se desenvuelven.
 */
import { apiGet, apiSend, apiUrl } from './client';
import type {
  AssetUploaded,
  FrontendCard,
  FrontendInput,
  GuideDetail,
  GuideFilters,
  GuideListPayload,
  GuideSearchHit,
  GuideSummary,
  RevisionDetail,
  RevisionSummary,
  TemplateDetail,
  TemplateInput,
  TemplateSaved,
  TemplateScope,
  TemplateSummary,
  TemplateVersionInput,
} from '@/types/guides';

// --- Guías ----------------------------------------------------------------------------------------

/** Con `q` el hub busca sobre lo publicado y cada fila trae `channels`. */
export async function fetchGuides(
  filters: GuideFilters = {},
  signal?: AbortSignal,
): Promise<Array<GuideSummary | GuideSearchHit>> {
  const payload = await fetchGuidePage(filters, signal);
  return payload.guides;
}

export function fetchGuidePage(filters: GuideFilters, signal?: AbortSignal): Promise<GuideListPayload> {
  return apiGet<GuideListPayload>('/guides/', { ...filters }, signal);
}

export function fetchGuide(id: number, signal?: AbortSignal): Promise<GuideDetail> {
  return apiGet<GuideDetail>(`/guides/${id}/`, undefined, signal);
}

export async function fetchRevisions(
  guideId: number,
  signal?: AbortSignal,
): Promise<RevisionSummary[]> {
  const payload = await apiGet<{ revisions: RevisionSummary[] }>(
    `/guides/${guideId}/revisions/`,
    undefined,
    signal,
  );
  return payload.revisions;
}

export function fetchRevision(
  guideId: number,
  number: number,
  signal?: AbortSignal,
): Promise<RevisionDetail> {
  return apiGet<RevisionDetail>(`/guides/${guideId}/revisions/${number}/`, undefined, signal);
}

// --- Publicar, descartar, obsoleta ----------------------------------------------------------------

/** Las casillas marcadas (`clave → true`); el hub rechaza con 400 y dice cuál falta. */
export function publishGuide(
  guideId: number,
  checklist: Record<string, boolean>,
  comment: string,
  draftRevision?: number,
): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${guideId}/publish/`, {
    checklist, comment, draft_revision: draftRevision,
  });
}

export function discardDraft(guideId: number, comment: string, draftRevision?: number): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${guideId}/discard-draft/`, { comment, draft_revision: draftRevision });
}

export function markObsolete(guideId: number, reason: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${guideId}/obsolete/`, { reason });
}

// --- Vigencia -------------------------------------------------------------------------------------

/** Reconfirma una guía pendiente. Sin `reviewed` el hub da por revisado lo que la persona ve. */
export function confirmGuide(
  guideId: number,
  reason: string,
  reviewed?: Record<string, unknown>,
): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${guideId}/confirm/`, {
    reason,
    ...(reviewed ? { reviewed } : {}),
  });
}

export function markGuidePending(guideId: number, reason: string): Promise<GuideDetail> {
  return apiSend<GuideDetail>('POST', `/guides/${guideId}/mark-pending/`, { reason });
}

// --- Capturas y PDF -------------------------------------------------------------------------------

export function uploadAsset(guideId: number, file: File, alt: string): Promise<AssetUploaded> {
  const form = new FormData();
  form.set('file', file);
  form.set('alt', alt);
  return apiSend<AssetUploaded>('POST', `/guides/${guideId}/assets/`, form);
}

/** El PDF no es JSON: se descarga con un enlace (la cookie de sesión viaja sola, mismo origen). */
export function guidePdfUrl(guideId: number): string {
  return apiUrl(`/guides/${guideId}/export/`, { format: 'pdf' });
}

// --- Plantillas -----------------------------------------------------------------------------------

export async function fetchTemplates(
  service?: string,
  signal?: AbortSignal,
): Promise<TemplateSummary[]> {
  const payload = await apiGet<{ templates: TemplateSummary[] }>(
    '/guide-templates/',
    { service },
    signal,
  );
  return payload.templates;
}

export function fetchTemplate(
  slug: string,
  service?: string,
  version?: number,
  signal?: AbortSignal,
  scope?: TemplateScope,
): Promise<TemplateDetail> {
  return apiGet<TemplateDetail>(`/guide-templates/${encodeURIComponent(slug)}/`, { service, version, scope }, signal);
}

export function createTemplate(input: TemplateInput): Promise<TemplateSaved> {
  return apiSend<TemplateSaved>('POST', '/guide-templates/', { ...input });
}

/** Una plantilla de servicio se identifica con `service`; la del hub no lo lleva. */
export function addTemplateVersion(
  slug: string,
  input: TemplateVersionInput,
  service?: string,
  scope?: TemplateScope,
): Promise<TemplateSaved> {
  const params = new URLSearchParams();
  if (service) params.set('service', service);
  if (scope) params.set('scope', scope);
  const query = params.size ? `?${params}` : '';
  return apiSend<TemplateSaved>('POST', `/guide-templates/${encodeURIComponent(slug)}/versions/${query}`, {
    ...input,
  });
}

// --- Ficha de frontend ----------------------------------------------------------------------------

/** 404 si el servicio no está registrado como frontend: no es un fallo, es «no lo es». */
export function fetchFrontend(service: string, signal?: AbortSignal): Promise<FrontendCard> {
  return apiGet<FrontendCard>(`/services/${service}/frontend/`, undefined, signal);
}

export function saveFrontend(service: string, input: FrontendInput): Promise<FrontendCard> {
  return apiSend<FrontendCard>('PUT', `/services/${service}/frontend/`, { ...input });
}
