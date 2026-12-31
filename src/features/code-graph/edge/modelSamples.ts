/** Las ubicaciones de FK entre modelos y de dependencias de migración que guarda el grafo: `archivo:línea detalle`. */

export interface ModelSampleRow {
  /** `archivo:línea`, lo que se copia. */
  path: string;
  line: number | null;
  /** `Modelo.campo → app.Modelo` o `app.migración`. */
  what: string;
}

export interface ModelSampleGroup {
  file: string;
  rows: ModelSampleRow[];
}

const SAMPLE = /^(.+?):(\d+)(?:\s+(.*))?$/;

/** Agrupa por archivo (en orden de aparición) y ordena cada grupo por línea; lo que no tenga la forma esperada queda sin línea. */
export function groupModelSamples(samples: readonly string[]): ModelSampleGroup[] {
  const groups = new Map<string, ModelSampleRow[]>();
  for (const sample of samples) {
    const match = SAMPLE.exec(sample);
    const file = match?.[1] ?? sample;
    const line = match?.[2] ? Number(match[2]) : null;
    const rows = groups.get(file) ?? [];
    rows.push({ path: line === null ? file : `${file}:${line}`, line, what: (match?.[3] ?? '').split(' | ')[0] ?? '' });
    groups.set(file, rows);
  }
  return [...groups.entries()].map(([file, rows]) => ({
    file, rows: rows.sort((a, b) => (a.line ?? 0) - (b.line ?? 0) || a.what.localeCompare(b.what)),
  }));
}
