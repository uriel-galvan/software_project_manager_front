/** Lo puro de la vista de errores y cortes: nombres cortos, orden, profundidad del árbol y el tono de cada veredicto. */
import type { TraceSpanNode, TraceVerdict, Verdict } from '@/types/diagnostics';

/** `requests.exceptions.ConnectTimeout` → `ConnectTimeout`: el paquete sobra, el título lo conserva. */
export function shortType(type: string): string {
  return type.split('.').pop() || type;
}

export function sortedCounts(counts: Record<string, number>): Array<[string, number]> {
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function totalOf(counts: Record<string, number>): number {
  return Object.values(counts).reduce((sum, value) => sum + value, 0);
}

/** Un 4xx suele ser de quien llama (datos, permisos); un 5xx o una falla sin respuesta, del destino. */
export function codeFamily(code: string): 'client' | 'server' | 'other' {
  const value = Number(code);
  if (value >= 400 && value < 500) return 'client';
  if (value >= 500 && value < 600) return 'server';
  return 'other';
}

/** `warning` solo si el hub pudo afirmarlo; `neutral` si no era concluyente. */
export function verdictTone(verdict: Verdict | TraceVerdict): 'danger' | 'neutral' {
  return verdict === 'ruptura' || verdict === 'corte' ? 'danger' : 'neutral';
}

/** Las veces que cae la proporción: «−100 %» si dejó de llamar del todo. */
export function dropLabel(drop: number): string {
  return `−${Math.round(drop * 100)} %`;
}

/** Profundidad de cada tramo según su padre (0 = raíz o padre de otro servicio sin reportar). Orden de entrada conservado. */
export function spanDepths(spans: readonly TraceSpanNode[]): Map<string, number> {
  const byId = new Map(spans.map((span) => [span.span, span]));
  const depths = new Map<string, number>();
  const depthOf = (span: TraceSpanNode, guard = 0): number => {
    const known = depths.get(span.span);
    if (known !== undefined) return known;
    const parent = span.parent ? byId.get(span.parent) : undefined;
    // `guard` corta un ciclo imposible pero posible en datos que no controlamos.
    const depth = parent && guard < 50 ? depthOf(parent, guard + 1) + 1 : 0;
    depths.set(span.span, depth);
    return depth;
  };
  spans.forEach((span) => depthOf(span));
  return depths;
}
