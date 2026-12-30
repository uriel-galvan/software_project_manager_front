/** Del cable (snake_case) a la pantalla «Flujos», y el flujo como texto para copiarlo: sin React, probado aparte. */
import type {
  FlowDetail, FlowDetailWire, FlowOperation, FlowOperations, FlowOperationsWire, FlowStep, FlowStepWire, FlowSummary,
} from '@/types/codeFlow';
import { FLOW_ROLES } from '@/types/codeFlow';
import type { IndexAvailability } from '@/types/codeModule';
import { accessFromWire } from './codeModule';

const NOT_PUBLISHED: IndexAvailability = { isAvailable: false, reason: 'not_published', commit: null };

function availability(wire: { available: boolean; reason: IndexAvailability['reason'] } | undefined): IndexAvailability {
  return wire ? { isAvailable: wire.available, reason: wire.reason, commit: null } : NOT_PUBLISHED;
}

/** `null` si el servicio aún no tiene grafo publicado. */
export function flowOperationsFromWire(wire: FlowOperationsWire): FlowOperations | null {
  if (!wire.available) return null;
  return {
    isAvailable: true, detail: availability(wire.detail), total: wire.total ?? 0, offset: wire.offset ?? 0,
    limit: wire.limit ?? 0,
    operations: (wire.operations ?? []).map((row): FlowOperation => ({
      operation: row.operation, method: row.method, route: row.route, file: row.file, qualname: row.qualname,
      module: row.module, description: row.description, descriptionSource: row.description_source, note: row.note,
    })),
  };
}

function stepFromWire(wire: FlowStepWire): FlowStep {
  return {
    index: wire.index, parent: wire.parent, depth: wire.depth, file: wire.file, qualname: wire.qualname,
    module: wire.module, kind: wire.kind, line: wire.line, endLine: wire.end_line, signature: wire.signature,
    doc: wire.doc, snippet: wire.snippet, truncated: wire.truncated, role: wire.role, crossesModule: wire.crosses_module,
    callLine: wire.call_line, callFile: wire.call_file, callCount: wire.call_count, repeats: wire.repeats,
    accesses: wire.accesses.map(accessFromWire), unresolved: wire.calls.unresolved, cut: wire.cut,
  };
}

const EMPTY_ROLES = Object.fromEntries(FLOW_ROLES.map((role) => [role, 0])) as FlowSummary['roles'];

/** `null` si el servicio aún no tiene grafo publicado; sin `steps` si falta el índice. */
export function flowFromWire(wire: FlowDetailWire): FlowDetail | null {
  if (!wire.available) return null;
  const summary = wire.summary;
  return {
    isAvailable: true, detail: availability(wire.detail), operation: wire.operation ?? '',
    description: wire.description ?? '', descriptionSource: wire.description_source ?? null, note: wire.note ?? null,
    steps: (wire.steps ?? []).map(stepFromWire),
    summary: {
      steps: summary?.steps ?? 0, depth: summary?.depth ?? 0, modules: summary?.modules ?? [],
      crossings: summary?.crossings ?? 0, reads: summary?.reads ?? [], writes: summary?.writes ?? [],
      roles: summary?.roles ?? EMPTY_ROLES, cuts: summary?.cuts ?? [], unresolvedCalls: summary?.unresolved_calls ?? 0,
    },
    maxDepth: wire.limits?.max_depth ?? 0, maxSteps: wire.limits?.max_steps ?? 0,
  };
}

/** Los textos que lleva el flujo copiado: vienen de i18n, porque se copia en el idioma de quien lo pide. */
export interface FlowTextLabels {
  role: (role: FlowStep['role']) => string;
  crosses: (module: string) => string;
  reads: (what: string) => string;
  writes: (what: string) => string;
  cut: (cut: NonNullable<FlowStep['cut']>) => string;
  disclaimer: string;
  noDescription: string;
}

function accessText(step: FlowStep, labels: FlowTextLabels): string[] {
  return step.accesses.map((access) => {
    const what = access.table ? `${access.model} (${access.table})` : access.model;
    return access.op === 'write' ? labels.writes(what) : labels.reads(what);
  });
}

/** El flujo como lista numerada con sangría por profundidad; con `withCode`, el fragmento de cada paso. */
export function flowAsText(flow: FlowDetail, labels: FlowTextLabels, withCode: boolean): string {
  const lines = [`${flow.operation} — ${flow.description || labels.noDescription}`, labels.disclaimer, ''];
  for (const step of flow.steps) {
    const pad = '   '.repeat(step.depth);
    const where = step.line === null ? step.file : `${step.file}:${step.line}`;
    const extra = [labels.role(step.role), step.crossesModule ? labels.crosses(step.module) : step.module, ...accessText(step, labels)];
    lines.push(`${pad}${step.index + 1}. ${step.qualname} — ${where} · ${extra.join(' · ')}`);
    if (step.doc) lines.push(`${pad}   ${step.doc}`);
    if (step.cut) lines.push(`${pad}   ↳ ${labels.cut(step.cut)}`);
    if (withCode && step.snippet) {
      lines.push(...step.snippet.split('\n').map((code) => `${pad}      ${code}`.trimEnd()), '');
    }
  }
  return lines.join('\n').trimEnd();
}

/** `op=MÉTODO ruta` de la URL: el hub lo busca tal cual, así que solo se limpia. */
export function parseOperationParam(value: string | null): string | null {
  const text = (value ?? '').trim();
  return text.includes(' ') ? text : null;
}
