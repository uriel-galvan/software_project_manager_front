/**
 * Contratos de las guías de uso, plantillas y ficha de frontend.
 * Espejan `apis/guides/presenters.py` y `apis/guides/serializers.py` del hub.
 */

import type { Environment } from './api';

export type GuideStatus = 'draft' | 'published' | 'obsolete';

/** `current` y `pending_review` solo aplican a una guía publicada; el resto repite `GuideStatus`. */
export type VigenciaState = 'current' | 'pending_review' | GuideStatus;

export type VigenciaCauseKind = 'endpoint_changed' | 'endpoint_retired' | 'front_changed';

export type GuideOrigin = 'web' | 'mcp';

export type GuideEventKind = 'publish' | 'confirm' | 'mark_pending' | 'obsolete' | 'discard';

export type TemplateScope = 'hub' | 'service';

export type FrontendFramework = 'angular' | 'react' | 'otro';

/** El último evento que validó la guía (publicar o reconfirmar). */
export interface VigenciaValidated {
  kind: GuideEventKind;
  origin: GuideOrigin;
  by: string;
  at: string;
  comment: string;
}

/** Lo corto de la vigencia, para listas. */
export interface VigenciaSummary {
  state: VigenciaState;
  causes: VigenciaCauseKind[];
  validated: VigenciaValidated | null;
}

export interface GuideSummary {
  id: number;
  service: string;
  slug: string;
  title: string;
  status: GuideStatus;
  metadata: Record<string, unknown>;
  published_revision: number | null;
  draft_revision: number | null;
  /** `null` si no hay borrador. */
  draft_valid: boolean | null;
  template: string | null;
  updated_at: string;
  vigencia: VigenciaSummary;
}

/** Con `q` el hub agrega los canales de la búsqueda híbrida que acertaron. */
export interface GuideSearchHit extends GuideSummary {
  channels: string[];
}

export interface EndpointRef {
  id: number;
  method: string;
  path: string;
  operation_id: string;
}

/** Un paso (o bloque de texto) de la guía que menciona lo que cambió. */
export interface AffectedStep {
  section: string | null;
  title: string;
  step?: number;
  block?: string;
  text: string;
}

export interface EndpointChangedCause {
  kind: 'endpoint_changed';
  endpoint: EndpointRef;
  contract_was: unknown;
  contract_now: unknown;
  /** Rutas del contrato donde difieren (`schema.responses.200 (nuevo)`). */
  changed: string[];
  contract_hash_now: string;
  steps: AffectedStep[];
}

export interface EndpointRetiredCause {
  kind: 'endpoint_retired';
  endpoint: EndpointRef;
  retired_at: string;
  steps: AffectedStep[];
  action: string;
}

export interface FrontChangedCause {
  kind: 'front_changed';
  repo: string;
  validated_commit: string;
  reported_commit: string;
  files: string[];
  files_in_guide: string[];
  at: string | null;
  by: string;
  reason: string;
  action: string;
}

export type VigenciaCause = EndpointChangedCause | EndpointRetiredCause | FrontChangedCause;

export interface VigenciaDetail {
  state: VigenciaState;
  causes: VigenciaCause[];
  validated: (VigenciaValidated & {
    reviewed: Record<string, unknown> | null;
    front_commit: string;
  }) | null;
}

export interface TemplateRef {
  slug: string;
  scope: TemplateScope;
  version: number;
}

export interface RevisionSummary {
  number: number;
  title: string;
  template: TemplateRef | null;
  origin: GuideOrigin;
  author: string;
  valid: boolean;
  errors: number;
  /** Ids de los endpoints que la revisión declara. */
  endpoints: number[];
  front_commit: string;
  created_at: string;
}

export interface GuideEvent {
  id: number;
  kind: GuideEventKind;
  origin: GuideOrigin;
  by: string;
  at: string;
  revision: number | null;
  checklist: Record<string, boolean>;
  comment: string;
  reviewed: Record<string, unknown> | null;
  front_commit: string;
}

/** Una casilla de publicación; el hub manda su texto, el front no lo duplica. */
export interface ChecklistItem {
  key: string;
  label: string;
}

export interface GuideDetail extends GuideSummary {
  /** Resultado de validar ahora el borrador, incluyendo las capturas aún ausentes. */
  draft_review: { problems: string[]; missing_assets: string[] } | null;
  vigencia_detalle: VigenciaDetail;
  revisions: RevisionSummary[];
  events: GuideEvent[];
  assets: number;
  checklist: ChecklistItem[];
}

/** Un error de validación del contenido de una revisión. */
export interface ContentIssue {
  ruta: string;
  mensaje: string;
  regla: string;
}

export interface GuideAsset {
  id: number;
  /** SHA-256 del archivo: es la referencia desde el contenido. */
  asset: string;
  alt: string;
  mime: string;
  width: number | null;
  height: number | null;
}

export interface RevisionDetail extends RevisionSummary {
  guide: number;
  /** Documento de la guía (bloques); su forma la define la plantilla. */
  content: unknown;
  validation_errors: ContentIssue[];
  /** Lo que impediría publicarla hoy, ya como texto. */
  problems: string[];
  front_repo: string;
  front_files: string[];
  metadata: Record<string, unknown>;
  assets: GuideAsset[];
  /** Documento completo y saneado: va solo dentro de un `iframe` con `sandbox`. */
  html: string;
}

export interface TemplateSummary {
  slug: string;
  name: string;
  description: string;
  scope: TemplateScope;
  /** Slug del servicio dueño; `null` en una plantilla del hub. */
  service: string | null;
  active: boolean;
  version: number | null;
  sections: string[];
  required_sections: string[];
}

/** Definición de una plantilla (JSON libre del lado del front; el hub la valida). */
export type TemplateDefinition = Record<string, unknown>;

export interface TemplateDetail extends TemplateSummary {
  version: number;
  versions: number[];
  definition: TemplateDefinition;
}

export interface TemplateSaved extends TemplateSummary {
  created_version: boolean;
}

export interface FrontendCard {
  service: string;
  framework: FrontendFramework;
  /** Slugs de los backends que consume. */
  backends: string[];
  updated_at: string;
}

// --- Envíos y filtros ---------------------------------------------------------------------------

export interface GuideFilters {
  environment?: Environment;
  service?: string;
  /** Guías de todos los servicios de un sistema (los que la persona puede leer). */
  system?: string;
  /** Con `service`: suma las de los demás servicios de su sistema. */
  include_linked?: boolean;
  slug?: string;
  status?: GuideStatus;
  template?: string;
  q?: string;
  /** Objeto JSON ya serializado, p. ej. `{"rol":"facturista"}`. */
  metadata?: string;
  limit?: number;
  offset?: number;
}

export interface GuideListPayload {
  guides: Array<GuideSummary | GuideSearchHit>;
  next_offset?: number | null;
}

export interface TemplateInput {
  slug: string;
  name: string;
  description: string;
  scope: TemplateScope;
  /** Obligatorio si `scope` es `service`. */
  service?: string;
  definition: TemplateDefinition;
  create_only?: boolean;
}

export interface TemplateVersionInput {
  definition: TemplateDefinition;
  name?: string;
  description?: string;
}

export interface FrontendInput {
  framework: FrontendFramework;
  backends: string[];
}

export interface AssetUploaded {
  id: number;
  asset: string;
  created: boolean;
  mime: string;
  width: number | null;
  height: number | null;
}
