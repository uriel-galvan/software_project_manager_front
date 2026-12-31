import { describe, expect, it } from 'vitest';
import type { DocStatus, DocStatusRow } from '@/types/api';
import { coverageLists, rowReason } from './coverageRows';

const row = (patch: Partial<DocStatusRow>): DocStatusRow => ({
  id: 1, method: 'GET', path: '/a/', summary: '', doc_status: 'current', ...patch,
});

describe('rowReason', () => {
  it('distingue cambio de contrato, de código y nunca comparada', () => {
    expect(rowReason(row({ doc_status: 'unverified', change_detected: true, stale_reasons: ['contract'] }))?.key).toBe('UX.COV_REASON_CONTRACT');
    expect(rowReason(row({ doc_status: 'unverified', change_detected: true, stale_reasons: ['code'] }))?.key).toBe('UX.COV_REASON_CODE');
    expect(rowReason(row({ doc_status: 'unverified', never_compared: true }))?.key).toBe('UX.COV_REASON_NEVER');
    expect(rowReason(row({ doc_status: 'unverified' }))?.key).toBe('UX.COV_REASON_UNCHECKED');
  });

  it('una nota vigente solo muestra aviso si cambió código cercano', () => {
    expect(rowReason(row({}))).toBeNull();
    expect(rowReason(row({ notice: 'code:deep' }))?.key).toBe('UX.COV_REASON_NOTICE');
  });
});

describe('coverageLists', () => {
  it('junta los sin verificar en «por validar» y tolera listas ausentes', () => {
    const status = {
      environment: 'dev', services: [],
      pending: [row({ id: 1, doc_status: 'missing' })],
      changed: [row({ id: 2, doc_status: 'unverified' })],
      unverified: [row({ id: 3, doc_status: 'unverified' })],
      current: [row({ id: 4 })],
    } as DocStatus;
    const lists = coverageLists(status);
    expect(lists.missing.map((r) => r.id)).toEqual([1]);
    expect(lists.toValidate.map((r) => r.id)).toEqual([2, 3]);
    expect(lists.documented.map((r) => r.id)).toEqual([4]);
    expect(coverageLists({ environment: 'dev', services: [] }).toValidate).toEqual([]);
  });
});
