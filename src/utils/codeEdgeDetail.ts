/** Del cable (snake_case) al detalle de una dependencia: sin React, probado aparte. */
import type {
  EdgeDetail, EdgeDetailWire, EdgeDirection, EdgeDirectionWire, EdgeSite, EdgeSiteWire,
} from '@/types/codeEdgeDetail';

function siteFromWire(site: EdgeSiteWire): EdgeSite {
  return {
    line: site.line,
    endLine: site.end_line,
    names: site.names,
    text: site.text,
    isDeferred: site.deferred,
    container: site.container,
    uses: site.uses,
    usesOmitted: site.uses_omitted,
    unresolved: site.unresolved,
  };
}

export function directionFromWire(wire: EdgeDirectionWire): EdgeDirection {
  return {
    source: wire.edge.source,
    target: wire.edge.target,
    imports: wire.edge.imports,
    deferred: wire.edge.deferred,
    relations: wire.edge.relations,
    migrations: wire.edge.migrations,
    files: wire.edge.files,
    samplesOmitted: wire.edge.samples_omitted,
    symbols: wire.edge.symbols,
    symbolsTotal: wire.edge.symbols_total,
    detail: {
      isAvailable: wire.detail.available,
      reason: wire.detail.reason,
      commit: wire.detail.commit,
      files: wire.detail.files.map((file) => ({ file: file.file, imports: file.imports.map(siteFromWire) })),
      sitesTotal: wire.detail.sites_total,
      sitesOmitted: wire.detail.sites_omitted,
    },
    samples: wire.samples ?? [],
    relationSamples: wire.relation_samples ?? [],
    migrationSamples: wire.migration_samples ?? [],
  };
}

/** `null` si el servicio aún no tiene grafo publicado. */
export function edgeDetailFromWire(wire: EdgeDetailWire): EdgeDetail | null {
  if (!wire.available || !wire.back) return null;
  return {
    ...directionFromWire(wire),
    isAvailable: true,
    commit: wire.commit ?? '',
    back: {
      exists: wire.back.exists,
      path: wire.back.path,
      hops: wire.back.hops,
      direct: wire.back.direct ? directionFromWire(wire.back.direct) : null,
    },
  };
}

/** `archivo:línea` → [archivo, línea]; lo que no tenga esa forma, sin línea. */
export function splitSample(sample: string): [string, number | null] {
  const cut = sample.lastIndexOf(':');
  const line = Number(sample.slice(cut + 1));
  return cut > 0 && Number.isInteger(line) ? [sample.slice(0, cut), line] : [sample, null];
}

/** Las muestras del grafo agrupadas por archivo, en orden: lo que se muestra sin el detalle de cada import. */
export function groupSamples(samples: readonly string[]): Array<{ file: string; lines: number[] }> {
  const byFile = new Map<string, number[]>();
  for (const sample of samples) {
    const [file, line] = splitSample(sample);
    const lines = byFile.get(file) ?? [];
    if (line !== null) lines.push(line);
    byFile.set(file, lines);
  }
  return [...byFile].map(([file, lines]) => ({ file, lines: lines.sort((a, b) => a - b) }));
}
