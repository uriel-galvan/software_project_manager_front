/**
 * Rutina nocturna y comprobación de contratos de API contra el servicio vivo.
 * Espejan `apis/knowledge/services/contracts.py` del hub y los `Check` de `docpipe.contract`.
 */

export type ContractVerdict = 'ok' | 'differs' | 'error' | 'unverifiable';

export type ContractAspect = 'route' | 'method' | 'path' | 'query' | 'auth' | 'header' | 'body' | 'response';

export interface ContractCheck {
  aspect: ContractAspect;
  /** Código estable del resultado: el front lo traduce con `CONTRACT.CODE.<code>`. */
  code: string;
  verdict: ContractVerdict;
  /** Campo, parámetro o cabecera al que se refiere; vacío si es del endpoint entero. */
  name: string;
  documented: string;
  observed: string;
}

/** La última comprobación de un endpoint de la nota. `status` nulo: nunca se comprobó. */
export interface EndpointContractCheck {
  endpoint_id: number;
  method: string;
  path: string;
  environment: string;
  is_retired: boolean;
  status: ContractVerdict | null;
  checked_at: string | null;
  base_url: string;
  checks: ContractCheck[];
}

export type RoutineRunStatus = 'ok' | 'failed' | 'aborted';
export type RoutineDayStatus = RoutineRunStatus | 'missing';
export type RoutineKind = 'check' | 'contract';

export interface RoutineRun {
  status: RoutineRunStatus;
  trigger: 'nightly' | 'manual';
  finished_at: string;
  summary: Record<string, unknown>;
  detail: string;
  build_url: string;
}

export interface RoutineDay {
  /** `yyyy-MM-dd` en la zona del hub. */
  date: string;
  status: RoutineDayStatus;
}

export interface RoutineKindStatus {
  last: RoutineRun | null;
  last_nightly_ok: RoutineRun | null;
  /** Corrió de noche alguna vez y lleva más de `stale_hours` sin hacerse. */
  is_stale: boolean;
  days: RoutineDay[];
}

export interface ServiceRoutine {
  service: string;
  stale_hours: number;
  check: RoutineKindStatus;
  contract: RoutineKindStatus;
}
