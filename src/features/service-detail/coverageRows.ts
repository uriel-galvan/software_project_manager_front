import type { DocStatus, DocStatusRow } from '@/types/api';

export interface RowReason {
  key: string;
  values?: Record<string, string | number>;
}

/** Por qué una fila merece atención; vacío para una nota validada sin avisos. */
export function rowReason(row: DocStatusRow): RowReason | null {
  if (row.doc_status === 'unverified') {
    if (row.change_detected) {
      const reasons = row.stale_reasons ?? [];
      if (reasons.includes('contract')) return { key: 'UX.COV_REASON_CONTRACT' };
      return { key: 'UX.COV_REASON_CODE' };
    }
    return { key: row.never_compared ? 'UX.COV_REASON_NEVER' : 'UX.COV_REASON_UNCHECKED' };
  }
  if (row.doc_status === 'current' && row.notice) return { key: 'UX.COV_REASON_NOTICE' };
  return null;
}

export interface CoverageLists {
  missing: DocStatusRow[];
  toValidate: DocStatusRow[];
  documented: DocStatusRow[];
}

/** Los tres grupos de la pantalla: sin nota, con nota por validar (cambió o nunca se comparó) y vigentes. */
export function coverageLists(status: DocStatus): CoverageLists {
  return {
    missing: status.pending ?? [],
    toValidate: [...(status.changed ?? []), ...(status.unverified ?? [])],
    documented: status.current ?? [],
  };
}
