import { describe, expect, it } from 'vitest';

import { ApiError, reasonsOf } from '@/api/client';
import {
  EMPTY_GUIDE_FILTERS,
  allChecked,
  availableActions,
  backendCandidates,
  canDocument,
  canManage,
  defaultRevision,
  emptyChecklist,
  eventKey,
  failureReasons,
  filterGuides,
  findGuideBySlug,
  hasPendingDraft,
  isObsoleteReasonValid,
  missingItems,
  publishBlock,
  publishPayload,
  revisionRole,
  statusBadge,
  statusCounts,
  templateSlugs,
  toggleBackend,
} from '@/utils/guides';
import type { ChecklistItem, GuideRevisionSummary, GuideSummary, Me } from '@/types/api';

function guide(over: Partial<GuideSummary> = {}): GuideSummary {
  return {
    id: 1,
    service: 'crm',
    slug: 'alta-de-clientes',
    title: 'Alta de clientes',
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

const CHECKLIST: ChecklistItem[] = [
  { key: 'leida', label: 'Leí la guía completa' },
  { key: 'capturas', label: 'Las capturas usan datos ficticios' },
  { key: 'pasos', label: 'Probé los pasos' },
  { key: 'plantilla', label: 'Sigue la plantilla' },
];

describe('estado de una guía', () => {
  it('da etiqueta y tono por estado, y gris para uno desconocido', () => {
    expect(statusBadge('published')).toEqual({ labelKey: 'GUIDES.STATUS_PUBLISHED', tone: 'ok' });
    expect(statusBadge('draft')).toEqual({ labelKey: 'GUIDES.STATUS_DRAFT', tone: 'info' });
    expect(statusBadge('obsolete')).toEqual({ labelKey: 'GUIDES.STATUS_OBSOLETE', tone: 'muted' });
    expect(statusBadge('pending_review')).toEqual({ labelKey: '', tone: 'muted' });
  });

  it('publicar solo con borrador y válido', () => {
    expect(publishBlock(guide({ draft_revision: 2, draft_valid: true }))).toBeNull();
    expect(publishBlock(guide({ draft_revision: null, draft_valid: null }))).toBe('no_draft');
    expect(publishBlock(guide({ draft_revision: 2, draft_valid: false }))).toBe('invalid');
    expect(publishBlock(guide({ status: 'obsolete', draft_revision: 2, draft_valid: true }))).toBe(
      'obsolete',
    );
    // Borrador sin veredicto: ante la duda no se ofrece publicar.
    expect(publishBlock(guide({ draft_revision: 2, draft_valid: null }))).toBe('invalid');
  });

  it('cada estado admite sus acciones', () => {
    const withDraft = guide({ draft_revision: 2, draft_valid: true });
    expect(availableActions(withDraft, true)).toEqual({
      publish: true,
      discard: true,
      obsolete: true,
      pdf: true,
    });

    // Borrador inválido: se puede descartar pero no publicar.
    expect(availableActions(guide({ draft_revision: 2, draft_valid: false }), true)).toMatchObject({
      publish: false,
      discard: true,
    });

    // Solo borrador, sin nada publicado: sin PDF.
    const onlyDraft = guide({
      status: 'draft',
      published_revision: null,
      draft_revision: 1,
      draft_valid: true,
    });
    expect(availableActions(onlyDraft, true)).toMatchObject({ publish: true, pdf: false });

    // Publicada sin borrador: no hay nada que publicar ni descartar.
    expect(availableActions(guide(), true)).toEqual({
      publish: false,
      discard: false,
      obsolete: true,
      pdf: true,
    });

    // Obsoleta: ni publicar ni marcarla otra vez ni PDF.
    const obsolete = guide({ status: 'obsolete' });
    expect(availableActions(obsolete, true)).toEqual({
      publish: false,
      discard: false,
      obsolete: false,
      pdf: false,
    });
  });

  it('sin permiso de escritura quedan solo las acciones de lectura', () => {
    const withDraft = guide({ draft_revision: 2, draft_valid: true });
    expect(availableActions(withDraft, false)).toEqual({
      publish: false,
      discard: false,
      obsolete: false,
      pdf: true,
    });
  });

  it('un borrador sobre una obsoleta no cuenta como pendiente', () => {
    expect(hasPendingDraft(guide({ draft_revision: 2 }))).toBe(true);
    expect(hasPendingDraft(guide({ draft_revision: null }))).toBe(false);
    expect(hasPendingDraft(guide({ status: 'obsolete', draft_revision: 2 }))).toBe(false);
  });
});

describe('lista de guías', () => {
  const guides = [
    guide({ id: 1, slug: 'a', template: 'manual-de-usuario' }),
    guide({ id: 2, slug: 'b', status: 'draft', published_revision: null, template: 'instalacion' }),
    guide({ id: 3, slug: 'c', status: 'obsolete', template: 'manual-de-usuario' }),
    guide({ id: 4, slug: 'd', template: null }),
  ];

  it('filtra por estado y por plantilla, y los dos a la vez', () => {
    expect(filterGuides(guides, EMPTY_GUIDE_FILTERS)).toHaveLength(4);
    expect(filterGuides(guides, { status: 'published', template: '' }).map((g) => g.id)).toEqual([1, 4]);
    expect(filterGuides(guides, { status: '', template: 'manual-de-usuario' }).map((g) => g.id)).toEqual([1, 3]);
    expect(
      filterGuides(guides, { status: 'obsolete', template: 'manual-de-usuario' }).map((g) => g.id),
    ).toEqual([3]);
    expect(filterGuides(guides, { status: 'draft', template: 'manual-de-usuario' })).toEqual([]);
  });

  it('cuenta por estado y lista las plantillas sin repetir ni nulos', () => {
    expect(statusCounts(guides)).toEqual({ draft: 1, published: 2, obsolete: 1 });
    expect(templateSlugs(guides)).toEqual(['instalacion', 'manual-de-usuario']);
  });

  it('resuelve el id desde el slug de la URL', () => {
    expect(findGuideBySlug(guides, 'b')?.id).toBe(2);
    expect(findGuideBySlug(guides, 'no-existe')).toBeUndefined();
  });

  it('abre por defecto la publicada, luego el borrador, luego la última', () => {
    const revisions = [{ number: 1 }, { number: 3 }, { number: 2 }] as GuideRevisionSummary[];
    expect(defaultRevision({ published_revision: 2, draft_revision: 3 }, revisions)).toBe(2);
    expect(defaultRevision({ published_revision: null, draft_revision: 3 }, revisions)).toBe(3);
    expect(defaultRevision({ published_revision: null, draft_revision: null }, revisions)).toBe(3);
    expect(defaultRevision({ published_revision: null, draft_revision: null }, [])).toBeNull();
  });

  it('dice qué papel juega cada revisión', () => {
    const g = { published_revision: 2, draft_revision: 3 };
    expect(revisionRole(g, 2)).toBe('published');
    expect(revisionRole(g, 3)).toBe('draft');
    expect(revisionRole(g, 1)).toBeNull();
  });

  it('traduce los eventos conocidos y no revienta con uno nuevo', () => {
    expect(eventKey('publish')).toBe('GUIDES.EVENT_PUBLISH');
    expect(eventKey('mark_pending')).toBe('GUIDES.EVENT_MARK_PENDING');
    expect(eventKey('algo_nuevo')).toBe('GUIDES.EVENT_OTHER');
  });
});

describe('lista de verificación', () => {
  it('empieza con todo sin marcar y no deja publicar', () => {
    const state = emptyChecklist(CHECKLIST);
    expect(state).toEqual({ leida: false, capturas: false, pasos: false, plantilla: false });
    expect(allChecked(CHECKLIST, state)).toBe(false);
    expect(missingItems(CHECKLIST, state)).toHaveLength(4);
  });

  it('dice cuáles faltan, en orden, y solo con todas marcadas deja publicar', () => {
    const state = { leida: true, capturas: false, pasos: true, plantilla: false };
    expect(missingItems(CHECKLIST, state).map((item) => item.key)).toEqual(['capturas', 'plantilla']);
    expect(allChecked(CHECKLIST, state)).toBe(false);
    expect(allChecked(CHECKLIST, { leida: true, capturas: true, pasos: true, plantilla: true })).toBe(true);
  });

  it('una casilla ausente del estado cuenta como sin marcar', () => {
    expect(allChecked(CHECKLIST, { leida: true })).toBe(false);
  });

  it('sin casillas no hay nada que confirmar: no se publica a ciegas', () => {
    expect(allChecked([], {})).toBe(false);
  });

  it('arma el cuerpo con las casillas conocidas y el comentario recortado', () => {
    const state = { leida: true, capturas: true, pasos: false, plantilla: true, ajena: true };
    expect(publishPayload(CHECKLIST, state, '  listo  ')).toEqual({
      checklist: { leida: true, capturas: true, pasos: false, plantilla: true },
      comment: 'listo',
    });
  });
});

describe('motivos de un error', () => {
  it('conserva cada motivo de la lista errors del hub', () => {
    const payload = {
      status: 'error' as const,
      error: 'No se puede publicar la revisión 2.',
      errors: ['falta marcar «Leí la guía completa»', 'falta la captura 3', 42, ''],
    };
    expect(reasonsOf(payload)).toEqual(['falta marcar «Leí la guía completa»', 'falta la captura 3']);
  });

  it('sin lista, ni envoltura de error, no hay motivos', () => {
    expect(reasonsOf(null)).toEqual([]);
    expect(reasonsOf({ status: 'error', error: 'x' })).toEqual([]);
    expect(reasonsOf({ status: 'success', data: 1 })).toEqual([]);
  });

  it('un ApiError muestra todos sus motivos; sin lista, el mensaje', () => {
    const many = new ApiError('No se puede publicar.', 400, 'ERRORS.UNKNOWN', ['uno', 'dos', 'tres']);
    expect(failureReasons(many)).toEqual(['uno', 'dos', 'tres']);
    expect(failureReasons(new ApiError('La guía está obsoleta.', 409, 'ERRORS.UNKNOWN'))).toEqual([
      'La guía está obsoleta.',
    ]);
    expect(failureReasons({ message: '' })).toEqual([]);
  });

  it('el motivo de obsolescencia pide 10 caracteres sin contar los espacios de los bordes', () => {
    expect(isObsoleteReasonValid('123456789')).toBe(false);
    expect(isObsoleteReasonValid('1234567890')).toBe(true);
    expect(isObsoleteReasonValid('   123456789   ')).toBe(false);
  });
});

describe('permisos y frontend', () => {
  const me = (services: Record<string, string[]>, permissions: string[] = []): Me => ({
    authenticated: true,
    permissions,
    services,
  });

  it('con el hub abierto (sin sesión) se puede todo; el hub lo vuelve a exigir', () => {
    expect(canDocument({ authenticated: false }, 'crm')).toBe(true);
    expect(canManage({ authenticated: false }, 'crm')).toBe(true);
  });

  it('con sesión, escribir pide SERVICE.DOCUMENT y registrar un frontend SERVICE.MANAGE', () => {
    const reader = me({ crm: ['SERVICE.READ'] });
    expect(canDocument(reader, 'crm')).toBe(false);
    expect(canManage(reader, 'crm')).toBe(false);
    expect(canDocument(me({ crm: ['SERVICE.READ', 'SERVICE.DOCUMENT'] }), 'crm')).toBe(true);
    expect(canManage(me({ crm: ['SERVICE.DOCUMENT'] }), 'crm')).toBe(false);
    expect(canDocument(me({ crm: ['SERVICE.DOCUMENT'] }), 'otro')).toBe(false);
    expect(canDocument(me({}, ['HUB.ADMIN']), 'crm')).toBe(true);
  });

  it('marca y desmarca backends conservando el orden y excluye al propio frontend', () => {
    expect(toggleBackend(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleBackend(['a', 'b'], 'a')).toEqual(['b']);
    const services = [{ reg_slug: 'web' }, { reg_slug: 'api' }];
    expect(backendCandidates(services, 'web')).toEqual([{ reg_slug: 'api' }]);
  });
});
