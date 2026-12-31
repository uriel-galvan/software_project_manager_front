/** Detalle de una dependencia A → B del código (`GET /services/<slug>/code-graph/edge/` del hub). */

/** Por qué el hub no trae el detalle de cada import: nunca se publicó el índice, es de otro commit, o el grafo es viejo. */
export type EdgeDetailReason = 'not_published' | 'stale' | 'old_graph';

/** Un símbolo del archivo que usa lo importado (`null` = a nivel de módulo). */
export interface EdgeUse {
  name: string;
  symbol: string | null;
  line: number;
  count: number;
  /** La línea de código donde se usa (enmascarada); no viene en los índices publicados antes de que docpipe la guardara. */
  text?: string;
}

/** Un import: su texto (enmascarado), dónde está escrito y quién usa lo que trae. */
export interface EdgeSite {
  line: number;
  endLine: number;
  names: string[];
  text: string;
  isDeferred: boolean;
  /** El símbolo donde está escrito; `null` = a nivel de módulo. */
  container: string | null;
  uses: EdgeUse[];
  usesOmitted: number;
  /** Nombres cuyo uso no se pudo atribuir (el nombre queda ligado más de una vez). */
  unresolved: string[];
}

export interface EdgeFileSites {
  file: string;
  imports: EdgeSite[];
}

export interface EdgeNamedCount {
  name: string;
  count: number;
}

export interface EdgeDirection {
  source: string;
  target: string;
  imports: number | null;
  deferred: number | null;
  relations: number | null;
  migrations: number | null;
  /** Archivos distintos con el import: exacto si hay índice; si no, el del grafo (`null` = no se sabe). */
  files: number | null;
  samplesOmitted: number | null;
  symbols: EdgeNamedCount[];
  symbolsTotal: number;
  detail: {
    isAvailable: boolean;
    reason: EdgeDetailReason | null;
    /** Commit del índice con que se armó el detalle. */
    commit: string | null;
    files: EdgeFileSites[];
    sitesTotal: number;
    sitesOmitted: number;
  };
  /** `archivo:línea` de las muestras del grafo: lo que hay cuando no hay detalle. */
  samples: string[];
  /** `archivo:línea Modelo.campo → app.Modelo`: dónde nacen las FK entre los dos módulos. */
  relationSamples: string[];
  /** `archivo:línea app.migración`: las migraciones de A que dependen de migraciones de B. */
  migrationSamples: string[];
}

export interface EdgeHop {
  source: string;
  target: string;
  imports: number | null;
}

export interface EdgeDetail extends EdgeDirection {
  isAvailable: boolean;
  commit: string;
  /** Camino más corto de B a A: si existe, la dependencia está en un ciclo. */
  back: { exists: boolean; path: string[]; hops: EdgeHop[]; direct: EdgeDirection | null };
}

export interface EdgeUseWire { name: string; symbol: string | null; line: number; count: number; text?: string }

export interface EdgeSiteWire {
  line: number;
  end_line: number;
  names: string[];
  text: string;
  deferred: boolean;
  container: string | null;
  uses: EdgeUseWire[];
  uses_omitted: number;
  unresolved: string[];
}

export interface EdgeDirectionWire {
  edge: {
    source: string;
    target: string;
    imports: number | null;
    deferred: number | null;
    relations: number | null;
    migrations: number | null;
    files: number | null;
    samples_omitted: number | null;
    symbols: EdgeNamedCount[];
    symbols_total: number;
  };
  detail: {
    available: boolean;
    reason: EdgeDetailReason | null;
    commit: string | null;
    files: Array<{ file: string; imports: EdgeSiteWire[] }>;
    sites_total: number;
    sites_omitted: number;
  };
  samples?: string[];
  relation_samples?: string[];
  migration_samples?: string[];
}

export interface EdgeDetailWire extends EdgeDirectionWire {
  available: boolean;
  commit?: string;
  back?: { exists: boolean; path: string[]; hops: EdgeHop[]; direct: EdgeDirectionWire | null };
}
