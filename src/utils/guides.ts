/** Lógica pura de las guías de uso: sin React ni red, se prueba con Vitest. */
import { documentableServices, manageableServices } from './docs';
import type {
  ChecklistItem,
  FrontendFramework,
  GuideEventKind,
  GuideRevisionSummary,
  GuideStatus,
  GuideSummary,
  Me,
  PublishInput,
} from '@/types/api';

/** El hub exige al menos 10 caracteres de motivo para marcar una guía obsoleta. */
export const MIN_OBSOLETE_REASON = 10;

/* ── estado ─────────────────────────────────────────────── */

export type BadgeTone = 'ok' | 'info' | 'muted';

export interface StatusBadge {
  /** Clave i18n de la etiqueta; vacía si el estado no se conoce (se muestra el crudo). */
  labelKey: string;
  tone: BadgeTone;
}

const STATUS_BADGES: Record<GuideStatus, StatusBadge> = {
  draft: { labelKey: 'GUIDES.STATUS_DRAFT', tone: 'info' },
  published: { labelKey: 'GUIDES.STATUS_PUBLISHED', tone: 'ok' },
  obsolete: { labelKey: 'GUIDES.STATUS_OBSOLETE', tone: 'muted' },
};

/** Etiqueta y tono de un estado; uno que el front no conoce queda en gris. */
export function statusBadge(status: GuideStatus | string): StatusBadge {
  return STATUS_BADGES[status as GuideStatus] ?? { labelKey: '', tone: 'muted' };
}

export const GUIDE_STATUSES: readonly GuideStatus[] = ['published', 'draft', 'obsolete'];

type ActionState = Pick<GuideSummary, 'status' | 'draft_revision' | 'draft_valid'>;

/** Por qué no se puede publicar (`null` = se puede). */
export type PublishBlock = 'obsolete' | 'no_draft' | 'invalid';

export function publishBlock(guide: ActionState): PublishBlock | null {
  if (guide.status === 'obsolete') return 'obsolete';
  if (guide.draft_revision === null) return 'no_draft';
  // `draft_valid` nulo con borrador no debería ocurrir; ante la duda no se ofrece publicar.
  if (guide.draft_valid !== true) return 'invalid';
  return null;
}

export interface GuideActions {
  publish: boolean;
  discard: boolean;
  obsolete: boolean;
  pdf: boolean;
}

/**
 * Qué acciones admite una guía. Publicar, descartar y marcar obsoleta piden permiso de
 * escritura (el hub lo vuelve a exigir); el PDF es de lectura y solo existe para lo publicado.
 */
export function availableActions(guide: ActionState, canWrite: boolean): GuideActions {
  return {
    publish: canWrite && publishBlock(guide) === null,
    discard: canWrite && guide.draft_revision !== null,
    obsolete: canWrite && guide.status !== 'obsolete',
    pdf: guide.status === 'published',
  };
}

/* ── lista ─────────────────────────────────────────────── */

export interface GuideFilters {
  status: GuideStatus | '';
  /** Slug de plantilla; vacío = todas. */
  template: string;
}

export const EMPTY_GUIDE_FILTERS: GuideFilters = { status: '', template: '' };

export function filterGuides(
  guides: readonly GuideSummary[],
  filters: GuideFilters,
): GuideSummary[] {
  return guides.filter(
    (guide) =>
      (!filters.status || guide.status === filters.status) &&
      (!filters.template || guide.template === filters.template),
  );
}

/** Cuántas guías hay por estado, para los contadores del filtro. */
export function statusCounts(guides: readonly GuideSummary[]): Record<GuideStatus, number> {
  const counts: Record<GuideStatus, number> = { draft: 0, published: 0, obsolete: 0 };
  for (const guide of guides) {
    if (guide.status in counts) counts[guide.status] += 1;
  }
  return counts;
}

/** Las plantillas distintas que usan las guías, en orden alfabético. */
export function templateSlugs(guides: readonly GuideSummary[]): string[] {
  const slugs = guides.map((guide) => guide.template).filter((slug): slug is string => !!slug);
  return [...new Set(slugs)].sort();
}

/** La guía de la URL: la API usa el id y la URL lleva el slug. */
export function findGuideBySlug(
  guides: readonly GuideSummary[],
  slug: string,
): GuideSummary | undefined {
  return guides.find((guide) => guide.slug === slug);
}

/** Una guía con un borrador por revisar (una obsoleta ya no se revisa). */
export function hasPendingDraft(guide: GuideSummary): boolean {
  return guide.status !== 'obsolete' && guide.draft_revision !== null;
}

/** La revisión que se abre por defecto: la publicada; si no hay, el borrador; si no, la última. */
export function defaultRevision(
  guide: Pick<GuideSummary, 'published_revision' | 'draft_revision'>,
  revisions: readonly GuideRevisionSummary[],
): number | null {
  if (guide.published_revision !== null) return guide.published_revision;
  if (guide.draft_revision !== null) return guide.draft_revision;
  if (revisions.length === 0) return null;
  return Math.max(...revisions.map((revision) => revision.number));
}

export type RevisionRole = 'published' | 'draft' | null;

/** Qué papel juega una revisión hoy: la publicada, el borrador, o ninguno (historial). */
export function revisionRole(
  guide: Pick<GuideSummary, 'published_revision' | 'draft_revision'>,
  revision: number,
): RevisionRole {
  if (guide.published_revision === revision) return 'published';
  if (guide.draft_revision === revision) return 'draft';
  return null;
}

/* ── bitácora ─────────────────────────────────────────────── */

const EVENT_KEYS: Record<GuideEventKind, string> = {
  publish: 'GUIDES.EVENT_PUBLISH',
  confirm: 'GUIDES.EVENT_CONFIRM',
  mark_pending: 'GUIDES.EVENT_MARK_PENDING',
  obsolete: 'GUIDES.EVENT_OBSOLETE',
  discard: 'GUIDES.EVENT_DISCARD',
};

/** Clave i18n de un tipo de evento; uno que el front no conoce cae en la genérica. */
export function eventKey(kind: GuideEventKind | string): string {
  return EVENT_KEYS[kind as GuideEventKind] ?? 'GUIDES.EVENT_OTHER';
}

/* ── lista de verificación ─────────────────────────────────── */

export type ChecklistState = Record<string, boolean>;

export function emptyChecklist(items: readonly ChecklistItem[]): ChecklistState {
  return Object.fromEntries(items.map((item) => [item.key, false]));
}

/** Las casillas sin marcar, en el orden en que llegan. */
export function missingItems(
  items: readonly ChecklistItem[],
  state: ChecklistState,
): ChecklistItem[] {
  return items.filter((item) => state[item.key] !== true);
}

/** Todas marcadas. Sin casillas no hay nada que confirmar: no se deja publicar a ciegas. */
export function allChecked(items: readonly ChecklistItem[], state: ChecklistState): boolean {
  return items.length > 0 && missingItems(items, state).length === 0;
}

/** El cuerpo de `POST publish/`: solo las casillas conocidas, cada una `true`/`false`. */
export function publishPayload(
  items: readonly ChecklistItem[],
  state: ChecklistState,
  comment: string,
): PublishInput {
  return {
    checklist: Object.fromEntries(items.map((item) => [item.key, state[item.key] === true])),
    comment: comment.trim(),
  };
}

/* ── motivos de un error ─────────────────────────────────── */

/** Todos los motivos de un fallo: la lista `errors` del hub si trae, o el mensaje solo. */
export function failureReasons(error: {
  message: string;
  reasons?: readonly string[];
}): string[] {
  if (error.reasons && error.reasons.length > 0) return [...error.reasons];
  return error.message ? [error.message] : [];
}

export function isObsoleteReasonValid(reason: string): boolean {
  return reason.trim().length >= MIN_OBSOLETE_REASON;
}

/* ── permisos ─────────────────────────────────────────────── */

/** Puede publicar, descartar y marcar obsoleta (`SERVICE.DOCUMENT`; con el hub abierto, todos). */
export function canDocument(me: Me | null, slug: string): boolean {
  return documentableServices(me, [slug]).length > 0;
}

/** Puede registrar el framework de un frontend (`SERVICE.MANAGE`). */
export function canManage(me: Me | null, slug: string): boolean {
  return manageableServices(me, [slug]).length > 0;
}

/* ── frontend ─────────────────────────────────────────────── */

export const FRONTEND_FRAMEWORKS: readonly FrontendFramework[] = ['angular', 'react', 'otro'];

/** Marca o desmarca un backend conservando el orden en que se eligieron. */
export function toggleBackend(current: readonly string[], slug: string): string[] {
  return current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
}

/** Los servicios que un frontend puede declarar como backend: todos menos él mismo. */
export function backendCandidates<T extends { reg_slug: string }>(
  services: readonly T[],
  frontendSlug: string,
): T[] {
  return services.filter((service) => service.reg_slug !== frontendSlug);
}
