/**
 * Lógica pura del índice global de guías: la lista de todas las guías que la persona puede ver,
 * agrupada y contada para la pantalla «Guías», la insignia del menú, la lista de servicios y el
 * encabezado del servicio. Sin React ni red.
 */
import { hasPendingDraft, isPendingReview } from './guides';
import type { GuideSummary } from '@/types/api';

/** El tope del hub (`GuideQuerySerializer.limit`): con tantas filas la lista puede estar recortada. */
export const GUIDES_LIST_LIMIT = 200;

/** ¿Pudo quedar fuera alguna guía? Con exactamente el tope de filas no hay forma de saberlo. */
export function isListTruncated(count: number, limit = GUIDES_LIST_LIMIT): boolean {
  return count >= limit;
}

/* ── fichas-filtro ─────────────────────────────────────────────── */

export type HubFilterKey = 'review' | 'pending' | 'published' | 'obsolete' | 'all';

/** En el orden en que se muestran las fichas. */
export const HUB_FILTERS: readonly HubFilterKey[] = [
  'review',
  'pending',
  'published',
  'obsolete',
  'all',
];

/**
 * Si la guía entra en la ficha. «Por revisar» = hay un borrador esperando publicarse (una guía
 * obsoleta no se publica, así que su borrador suelto no cuenta); es independiente del estado:
 * una publicada con un borrador nuevo cuenta aquí y en «Publicadas».
 */
export function matchesHubFilter(guide: GuideSummary, filter: HubFilterKey): boolean {
  switch (filter) {
    case 'review':
      return hasPendingDraft(guide);
    case 'pending':
      return isPendingReview(guide);
    case 'published':
      return guide.status === 'published';
    case 'obsolete':
      return guide.status === 'obsolete';
    default:
      return true;
  }
}

export function hubFilterCounts(guides: readonly GuideSummary[]): Record<HubFilterKey, number> {
  const counts: Record<HubFilterKey, number> = {
    review: 0,
    pending: 0,
    published: 0,
    obsolete: 0,
    all: guides.length,
  };
  for (const guide of guides) {
    if (hasPendingDraft(guide)) counts.review += 1;
    if (isPendingReview(guide)) counts.pending += 1;
    if (guide.status === 'published') counts.published += 1;
    if (guide.status === 'obsolete') counts.obsolete += 1;
  }
  return counts;
}

/** «Por revisar» si hay alguna; si no, «Todas»: lo primero que debe ver quien llega es lo que espera por él. */
export function initialHubFilter(guides: readonly GuideSummary[]): HubFilterKey {
  return guides.some(hasPendingDraft) ? 'review' : 'all';
}

/**
 * Cuántas guías requieren atención de una persona: con un borrador por publicar o pendientes de
 * vigencia. Cada guía cuenta una sola vez aunque tenga las dos cosas.
 */
export function attentionCount(guides: readonly GuideSummary[]): number {
  return guides.filter((guide) => hasPendingDraft(guide) || isPendingReview(guide)).length;
}

export interface HubQuery {
  filter: HubFilterKey;
  /** Slug del servicio; vacío = todos. */
  service: string;
  /** Texto libre: título o slug de la guía. */
  text: string;
}

export function filterHubGuides(
  guides: readonly GuideSummary[],
  query: HubQuery,
): GuideSummary[] {
  const needle = query.text.trim().toLowerCase();
  return guides.filter((guide) => {
    if (!matchesHubFilter(guide, query.filter)) return false;
    if (query.service && guide.service !== query.service) return false;
    if (needle && !`${guide.title} ${guide.slug}`.toLowerCase().includes(needle)) return false;
    return true;
  });
}

/** Los servicios que tienen guías, en orden alfabético por slug. */
export function guideServices(guides: readonly GuideSummary[]): string[] {
  return [...new Set(guides.map((guide) => guide.service))].sort();
}

/* ── por servicio ─────────────────────────────────────────────── */

export interface ServiceGuideCounts {
  total: number;
  published: number;
  obsolete: number;
  /** Con un borrador por publicar (incluye las guías nuevas que solo tienen borrador). */
  review: number;
  /** Publicadas con cambios por revisar (vigencia). */
  pending: number;
}

export const NO_GUIDES: ServiceGuideCounts = {
  total: 0,
  published: 0,
  obsolete: 0,
  review: 0,
  pending: 0,
};

export function groupByService(
  guides: readonly GuideSummary[],
): Map<string, ServiceGuideCounts> {
  const grouped = new Map<string, ServiceGuideCounts>();
  for (const guide of guides) {
    const counts = grouped.get(guide.service) ?? { ...NO_GUIDES };
    counts.total += 1;
    if (guide.status === 'published') counts.published += 1;
    if (guide.status === 'obsolete') counts.obsolete += 1;
    if (hasPendingDraft(guide)) counts.review += 1;
    if (isPendingReview(guide)) counts.pending += 1;
    grouped.set(guide.service, counts);
  }
  return grouped;
}

export type CountTone = 'plain' | 'review' | 'warn' | 'muted';

export interface CountPart {
  kind: 'published' | 'review' | 'pending' | 'obsolete';
  count: number;
  tone: CountTone;
}

/** Las piezas del resumen compacto («2 publicadas · 1 por revisar»): solo las que no son cero. */
export function compactCountParts(counts: ServiceGuideCounts): CountPart[] {
  const parts: CountPart[] = [
    { kind: 'published', count: counts.published, tone: 'plain' },
    { kind: 'review', count: counts.review, tone: 'review' },
    { kind: 'pending', count: counts.pending, tone: 'warn' },
    { kind: 'obsolete', count: counts.obsolete, tone: 'muted' },
  ];
  return parts.filter((part) => part.count > 0);
}
