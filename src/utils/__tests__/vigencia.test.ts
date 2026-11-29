import { describe, expect, it } from 'vitest';

import {
  MIN_CONFIRM_REASON,
  MIN_MARK_PENDING_REASON,
  canReconfirm,
  causeKinds,
  causeLabelKey,
  isConfirmReasonValid,
  isMarkPendingReasonValid,
  isPendingReview,
  reconfirmBlock,
  reconfirmation,
  takeFirst,
  vigenciaActions,
} from '@/utils/guides';
import type { GuideSummary, Vigencia, VigenciaCause } from '@/types/api';

type Stateful = Pick<GuideSummary, 'status' | 'vigencia'>;

function vigencia(over: Partial<Vigencia> = {}): Vigencia {
  return { state: 'current', causes: [], validated: null, ...over };
}

function guide(over: Partial<Stateful> = {}): Stateful {
  return { status: 'published', vigencia: vigencia(), ...over };
}

const CHANGED: VigenciaCause = {
  kind: 'endpoint_changed',
  endpoint: { id: 7, method: 'POST', path: '/clientes', operation_id: 'crear' },
  contract_was: {},
  contract_now: {},
  changed: ['schema.responses.200'],
  contract_hash_now: 'abc',
  steps: [],
};

const RETIRED: VigenciaCause = {
  kind: 'endpoint_retired',
  endpoint: { id: 8, method: 'GET', path: '/viejo', operation_id: 'viejo' },
  retired_at: '2026-11-20T10:00:00Z',
  steps: [],
  action: 'regenera',
};

const FRONT: VigenciaCause = {
  kind: 'front_changed',
  repo: 'crm-front',
  validated_commit: 'aaaaaaaa',
  reported_commit: 'bbbbbbbb',
  files: ['src/a.ts'],
  files_in_guide: [],
  at: '2026-11-25T10:00:00Z',
  by: 'agente',
  reason: '',
  action: 'compara',
};

describe('vigencia de una guía', () => {
  it('detecta una guía pendiente de revisión', () => {
    expect(isPendingReview(guide())).toBe(false);
    expect(isPendingReview(guide({ vigencia: vigencia({ state: 'pending_review' }) }))).toBe(true);
    expect(isPendingReview(guide({ vigencia: vigencia({ state: 'obsolete' }) }))).toBe(false);
  });

  it('da una etiqueta legible por causa y una genérica para una desconocida', () => {
    expect(causeLabelKey('endpoint_changed')).toBe('GUIDES.CAUSE_ENDPOINT_CHANGED');
    expect(causeLabelKey('endpoint_retired')).toBe('GUIDES.CAUSE_ENDPOINT_RETIRED');
    expect(causeLabelKey('front_changed')).toBe('GUIDES.CAUSE_FRONT_CHANGED');
    expect(causeLabelKey('otra_cosa')).toBe('GUIDES.CAUSE_OTHER');
  });

  it('junta las clases de causa sin repetir y en orden, de la lista corta o del detalle', () => {
    expect(causeKinds(['endpoint_changed', 'front_changed', 'endpoint_changed'])).toEqual([
      'endpoint_changed',
      'front_changed',
    ]);
    expect(causeKinds([CHANGED, { ...CHANGED }, FRONT])).toEqual(['endpoint_changed', 'front_changed']);
    expect(causeKinds([])).toEqual([]);
  });

  it('no deja reconfirmar si algún endpoint se retiró, aunque haya otras causas', () => {
    expect(canReconfirm([CHANGED])).toBe(true);
    expect(canReconfirm([FRONT, CHANGED])).toBe(true);
    expect(reconfirmBlock([RETIRED])).toBe('retired');
    expect(reconfirmBlock([CHANGED, RETIRED, FRONT])).toBe('retired');
    expect(canReconfirm([CHANGED, RETIRED])).toBe(false);
  });

  it('no hay nada que reconfirmar sin causas', () => {
    expect(reconfirmBlock([])).toBe('nothing_pending');
    expect(canReconfirm([])).toBe(false);
  });

  it('valida el largo del motivo sin contar los espacios de los extremos', () => {
    expect(MIN_CONFIRM_REASON).toBe(20);
    expect(MIN_MARK_PENDING_REASON).toBe(10);
    expect(isConfirmReasonValid('x'.repeat(19))).toBe(false);
    expect(isConfirmReasonValid('x'.repeat(20))).toBe(true);
    expect(isConfirmReasonValid(`   ${'x'.repeat(19)}   `)).toBe(false);
    expect(isConfirmReasonValid('')).toBe(false);
    expect(isMarkPendingReasonValid('x'.repeat(9))).toBe(false);
    expect(isMarkPendingReasonValid('x'.repeat(10))).toBe(true);
    expect(isMarkPendingReasonValid(`  ${'x'.repeat(9)}  `)).toBe(false);
  });

  it('ofrece reconfirmar solo a quien escribe y si la guía publicada esta pendiente', () => {
    const pending = guide({
      vigencia: vigencia({ state: 'pending_review', causes: ['front_changed'] }),
    });
    expect(vigenciaActions(pending, true)).toEqual({ reconfirm: true, markPending: false });
    expect(vigenciaActions(pending, false)).toEqual({ reconfirm: false, markPending: false });
  });

  it('ofrece marcar pendiente solo a quien escribe y si la guía publicada esta vigente', () => {
    expect(vigenciaActions(guide(), true)).toEqual({ reconfirm: false, markPending: true });
    expect(vigenciaActions(guide(), false)).toEqual({ reconfirm: false, markPending: false });
  });

  it('no ofrece acciones de vigencia en borradores ni en obsoletas', () => {
    const draft = guide({ status: 'draft', vigencia: vigencia({ state: 'draft' }) });
    const obsolete = guide({ status: 'obsolete', vigencia: vigencia({ state: 'obsolete' }) });
    expect(vigenciaActions(draft, true)).toEqual({ reconfirm: false, markPending: false });
    expect(vigenciaActions(obsolete, true)).toEqual({ reconfirm: false, markPending: false });
  });

  it('dice quien reconfirmo: un agente por MCP o una persona por la web', () => {
    const base = {
      kind: 'confirm',
      by: 'ana',
      at: '2026-11-26T09:00:00Z',
      comment: 'revise el campo',
    } as const;
    expect(reconfirmation(vigencia({ validated: { ...base, origin: 'mcp' } }))).toEqual({
      byAgent: true,
      by: 'ana',
      at: '2026-11-26T09:00:00Z',
      comment: 'revise el campo',
    });
    expect(reconfirmation(vigencia({ validated: { ...base, origin: 'web' } }))?.byAgent).toBe(
      false,
    );
  });

  it('publicar no es reconfirmar, y una guía pendiente ya no esta reconfirmada', () => {
    const published = { kind: 'publish', origin: 'web', by: 'ana', at: '', comment: '' } as const;
    const confirmed = { ...published, kind: 'confirm', origin: 'mcp' } as const;
    expect(reconfirmation(vigencia({ validated: published }))).toBeNull();
    expect(reconfirmation(vigencia({ validated: null }))).toBeNull();
    expect(reconfirmation(vigencia({ state: 'pending_review', validated: confirmed }))).toBeNull();
    expect(reconfirmation(vigencia({ state: 'obsolete', validated: confirmed }))).toBeNull();
  });

  it('corta las listas largas y cuenta lo que queda fuera', () => {
    expect(takeFirst([1, 2, 3], 5)).toEqual({ shown: [1, 2, 3], hidden: 0 });
    expect(takeFirst([1, 2, 3, 4, 5], 2)).toEqual({ shown: [1, 2], hidden: 3 });
    expect(takeFirst([], 2)).toEqual({ shown: [], hidden: 0 });
  });
});
