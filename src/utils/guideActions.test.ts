import { describe, expect, it } from 'vitest';
import type { GuideDetail } from '@/types/guides';
import {
  GUIDE_CAPTURE_MAX, guideActionBlocks, guideCaptureError, guideReasonMinimum,
  isGuideChecklistComplete, isGuideReasonValid,
} from './guideActions';
import { canDocumentService, PERMISSION } from './permissions';

const draft: Parameters<typeof guideActionBlocks>[0] = {
  status: 'draft', draft_revision: 1, published_revision: null,
  draft_review: { problems: [], missing_assets: [] },
  vigencia: { state: 'draft', causes: [], validated: null },
};

const published: typeof draft = {
  status: 'published', draft_revision: null, published_revision: 1, draft_review: null,
  vigencia: { ...draft.vigencia, state: 'current' },
};

describe('acciones de guías', () => {
  it('exige SERVICE.DOCUMENT sobre el servicio de la guía, incluso para el control PDF', () => {
    const me = { authenticated: true, login: 'ana', services: {
      billing: [PERMISSION.SERVICE_READ],
      inventario: [PERMISSION.SERVICE_DOCUMENT],
    } };
    expect(canDocumentService(null, 'billing')).toBe(false);
    expect(canDocumentService(me, 'billing')).toBe(false);
    expect(canDocumentService(me, 'inventario')).toBe(true);
    expect(new Set(Object.values(guideActionBlocks(published, false)))).toEqual(new Set(['PERMISSION']));
  });

  it('solo permite publicar si la revisión tiene validación actual sin bloqueos', () => {
    expect(guideActionBlocks(draft, true)).toMatchObject({
      publish: null, discard: null, obsolete: null, upload: 'NO_MISSING_CAPTURES', pdf: 'NO_PUBLISHED',
      confirm: 'NO_PUBLISHED', pending: 'NO_PUBLISHED',
    });
    expect(guideActionBlocks({ ...draft, draft_review: null }, true).publish).toBe('NO_REVIEW');
    expect(guideActionBlocks(draft, true, true).publish).toBe('LOADING');
    expect(guideActionBlocks({ ...draft, draft_review: { problems: ['Error'], missing_assets: [] } }, true))
      .toMatchObject({ publish: 'DRAFT_PROBLEMS', upload: 'NO_MISSING_CAPTURES' });
    expect(guideActionBlocks({ ...draft, draft_review: { problems: [], missing_assets: ['sha'] } }, true))
      .toMatchObject({ publish: 'DRAFT_PROBLEMS', upload: null });
  });

  it('mantiene disponible el PDF publicado con borrador o pendiente y lo bloquea si queda obsoleta', () => {
    expect(guideActionBlocks({ ...draft, status: 'published', published_revision: 1 }, true).pdf).toBeNull();
    type Cause = GuideDetail['vigencia']['causes'][number];
    const pending = (causes: Cause[]): typeof draft => ({
      ...published, vigencia: { ...published.vigencia, state: 'pending_review', causes },
    });
    expect(guideActionBlocks(published, true)).toMatchObject({
      pending: null, confirm: 'NOT_PENDING', pdf: null, publish: 'NO_DRAFT',
    });
    expect(guideActionBlocks(pending(['front_changed']), true)).toMatchObject({ confirm: null, pdf: null });
    expect(guideActionBlocks(pending(['endpoint_retired']), true).confirm).toBe('ENDPOINT_RETIRED');
    expect(guideActionBlocks({ ...published, status: 'obsolete' }, true)).toMatchObject({
      publish: 'OBSOLETE', pdf: 'OBSOLETE', pending: 'OBSOLETE', obsolete: 'OBSOLETE',
    });
  });
});

describe('validación de acciones', () => {
  it('valida motivos recortados según cada acción', () => {
    for (const [action, minimum] of [['pending', 10], ['obsolete', 10], ['confirm', 20]] as const) {
      expect(guideReasonMinimum(action)).toBe(minimum);
      expect(isGuideReasonValid(' '.repeat(minimum), minimum)).toBe(false);
      expect(isGuideReasonValid(`  ${'á'.repeat(minimum - 1)}  `, minimum)).toBe(false);
      expect(isGuideReasonValid(`  ${'á'.repeat(minimum)}  `, minimum)).toBe(true);
    }
    expect(isGuideReasonValid('a'.repeat(2001), 20)).toBe(false);
  });

  it('acepta PNG, JPEG y WebP de hasta 2 MB y rechaza otros tipos o tamaños', () => {
    for (const type of ['image/png', 'image/jpeg', 'image/webp']) {
      expect(guideCaptureError({ type, size: GUIDE_CAPTURE_MAX })).toBeNull();
    }
    expect(guideCaptureError({ type: 'image/png', size: 0 })).toBe('EMPTY');
    expect(guideCaptureError({ type: 'image/png', size: GUIDE_CAPTURE_MAX + 1 })).toBe('SIZE');
    expect(guideCaptureError({ type: 'image/svg+xml', size: 1 })).toBe('TYPE');
  });

  it('exige marcar todas las casillas devueltas por el hub', () => {
    const items = [{ key: 'nueva', label: 'Nueva' }, { key: 'otra', label: 'Otra' }];
    expect(isGuideChecklistComplete([], new Set())).toBe(false);
    expect(isGuideChecklistComplete(items, new Set(['nueva', 'anterior']))).toBe(false);
    expect(isGuideChecklistComplete(items, new Set(['nueva', 'otra']))).toBe(true);
  });
});
