import { describe, expect, it } from 'vitest';

import {
  GUIDES_LIST_LIMIT,
  NO_GUIDES,
  attentionCount,
  compactCountParts,
  filterHubGuides,
  groupByService,
  guideServices,
  hubFilterCounts,
  initialHubFilter,
  isListTruncated,
  matchesHubFilter,
} from '@/utils/guidesIndex';
import type { GuideSummary, Vigencia } from '@/types/api';

let nextId = 1;

function guide(over: Partial<GuideSummary> = {}): GuideSummary {
  const id = nextId++;
  return {
    id,
    service: 'crm',
    slug: `guia-${id}`,
    title: `Guía ${id}`,
    status: 'published',
    metadata: {},
    published_revision: 1,
    draft_revision: null,
    draft_valid: null,
    template: 'manual-de-usuario',
    updated_at: '2026-11-27T12:00:00Z',
    vigencia: { state: 'current', causes: [], validated: null },
    ...over,
  };
}

const PENDING: Vigencia = { state: 'pending_review', causes: ['endpoint_changed'], validated: null };

/** Publicada con una revisión nueva en borrador. */
const publishedWithDraft = (over: Partial<GuideSummary> = {}): GuideSummary =>
  guide({ draft_revision: 2, draft_valid: true, ...over });

/** Guía nueva: nunca se publicó, solo existe su primer borrador. */
const newDraft = (over: Partial<GuideSummary> = {}): GuideSummary =>
  guide({ status: 'draft', published_revision: null, draft_revision: 1, draft_valid: true, ...over });

const pending = (over: Partial<GuideSummary> = {}): GuideSummary =>
  guide({ vigencia: PENDING, ...over });

const obsolete = (over: Partial<GuideSummary> = {}): GuideSummary =>
  guide({ status: 'obsolete', ...over });

describe('fichas-filtro', () => {
  it('una publicada con borrador cuenta en «por revisar» y en «publicadas»', () => {
    const list = [publishedWithDraft()];
    expect(hubFilterCounts(list)).toEqual({
      review: 1,
      pending: 0,
      published: 1,
      obsolete: 0,
      all: 1,
    });
  });

  it('una guía nueva en borrador cuenta en «por revisar» y no en «publicadas»', () => {
    const list = [newDraft()];
    expect(hubFilterCounts(list)).toEqual({
      review: 1,
      pending: 0,
      published: 0,
      obsolete: 0,
      all: 1,
    });
  });

  it('una pendiente de vigencia con borrador cuenta en las dos fichas', () => {
    const both = pending({ draft_revision: 2, draft_valid: false });
    expect(matchesHubFilter(both, 'review')).toBe(true);
    expect(matchesHubFilter(both, 'pending')).toBe(true);
    expect(matchesHubFilter(both, 'published')).toBe(true);
    expect(matchesHubFilter(both, 'obsolete')).toBe(false);
    expect(matchesHubFilter(both, 'all')).toBe(true);
  });

  it('una obsoleta solo cuenta como obsoleta, aunque conserve un borrador suelto', () => {
    const list = [obsolete({ draft_revision: 3, draft_valid: true })];
    expect(hubFilterCounts(list)).toEqual({
      review: 0,
      pending: 0,
      published: 0,
      obsolete: 1,
      all: 1,
    });
  });

  it('una lista vacía da ceros', () => {
    expect(hubFilterCounts([])).toEqual({
      review: 0,
      pending: 0,
      published: 0,
      obsolete: 0,
      all: 0,
    });
  });

  it('el filtro inicial es «por revisar» solo si hay un borrador por publicar', () => {
    expect(initialHubFilter([])).toBe('all');
    expect(initialHubFilter([guide(), pending(), obsolete()])).toBe('all');
    expect(initialHubFilter([guide(), newDraft()])).toBe('review');
    expect(initialHubFilter([publishedWithDraft()])).toBe('review');
    // Un borrador de una obsoleta no se puede publicar: no manda al filtro «por revisar».
    expect(initialHubFilter([obsolete({ draft_revision: 2 })])).toBe('all');
  });
});

describe('guías que requieren atención', () => {
  it('suma borradores por publicar y pendientes de vigencia', () => {
    const list = [guide(), newDraft(), publishedWithDraft(), pending(), obsolete()];
    expect(attentionCount(list)).toBe(3);
  });

  it('una guía pendiente y con borrador cuenta una sola vez', () => {
    expect(attentionCount([pending({ draft_revision: 2, draft_valid: true })])).toBe(1);
  });

  it('las obsoletas y la lista vacía no piden atención', () => {
    expect(attentionCount([])).toBe(0);
    expect(attentionCount([obsolete(), obsolete({ draft_revision: 1 })])).toBe(0);
  });
});

describe('filtrar la tabla', () => {
  const list = [
    guide({ service: 'crm', title: 'Alta de clientes', slug: 'alta-de-clientes' }),
    newDraft({ service: 'helpdesk', title: 'Crear un ticket nuevo', slug: 'crear-ticket' }),
    obsolete({ service: 'crm', title: 'Baja de clientes', slug: 'baja' }),
  ];
  const all = { filter: 'all', service: '', text: '' } as const;

  it('sin criterios devuelve todo, en el mismo orden', () => {
    expect(filterHubGuides(list, all)).toEqual(list);
  });

  it('filtra por ficha, por servicio y por texto a la vez', () => {
    expect(filterHubGuides(list, { ...all, filter: 'review' })).toEqual([list[1]]);
    expect(filterHubGuides(list, { ...all, service: 'crm' })).toEqual([list[0], list[2]]);
    expect(filterHubGuides(list, { ...all, service: 'crm', filter: 'obsolete' })).toEqual([list[2]]);
    expect(filterHubGuides(list, { ...all, service: 'helpdesk', filter: 'obsolete' })).toEqual([]);
  });

  it('el texto busca en el título y en el slug, sin importar mayúsculas ni espacios al borde', () => {
    expect(filterHubGuides(list, { ...all, text: '  CLIENTES ' })).toEqual([list[0], list[2]]);
    expect(filterHubGuides(list, { ...all, text: 'crear-ticket' })).toEqual([list[1]]);
    expect(filterHubGuides(list, { ...all, text: 'inexistente' })).toEqual([]);
  });

  it('los servicios con guías salen sin repetir y ordenados', () => {
    expect(guideServices(list)).toEqual(['crm', 'helpdesk']);
    expect(guideServices([])).toEqual([]);
  });
});

describe('por servicio', () => {
  it('agrupa y cuenta cada servicio por separado', () => {
    const grouped = groupByService([
      guide({ service: 'crm' }),
      publishedWithDraft({ service: 'crm' }),
      pending({ service: 'crm' }),
      obsolete({ service: 'crm' }),
      newDraft({ service: 'helpdesk' }),
    ]);
    expect(grouped.get('crm')).toEqual({ total: 4, published: 3, obsolete: 1, review: 1, pending: 1 });
    expect(grouped.get('helpdesk')).toEqual({ total: 1, published: 0, obsolete: 0, review: 1, pending: 0 });
    expect(grouped.get('otro')).toBeUndefined();
  });

  it('sin guías no hay grupos', () => {
    expect(groupByService([]).size).toBe(0);
  });

  it('el resumen compacto omite los ceros y conserva el orden', () => {
    expect(compactCountParts({ total: 3, published: 2, obsolete: 0, review: 1, pending: 0 })).toEqual([
      { kind: 'published', count: 2, tone: 'plain' },
      { kind: 'review', count: 1, tone: 'review' },
    ]);
    expect(compactCountParts({ total: 2, published: 0, obsolete: 2, review: 0, pending: 0 })).toEqual([
      { kind: 'obsolete', count: 2, tone: 'muted' },
    ]);
    expect(compactCountParts(NO_GUIDES)).toEqual([]);
  });
});

describe('el tope de 200 filas', () => {
  const full = Array.from({ length: GUIDES_LIST_LIMIT }, () => guide());

  it('con exactamente 200 se avisa que pudo recortarse', () => {
    expect(GUIDES_LIST_LIMIT).toBe(200);
    expect(isListTruncated(full.length)).toBe(true);
    expect(isListTruncated(199)).toBe(false);
    expect(isListTruncated(0)).toBe(false);
  });

  it('con 200 filas las funciones puras siguen contando bien', () => {
    const list = [...full.slice(0, 197), newDraft(), pending(), obsolete()];
    expect(list).toHaveLength(200);
    expect(hubFilterCounts(list)).toEqual({
      review: 1,
      pending: 1,
      published: 198,
      obsolete: 1,
      all: 200,
    });
    expect(attentionCount(list)).toBe(2);
    expect(groupByService(list).get('crm')?.total).toBe(200);
  });
});
