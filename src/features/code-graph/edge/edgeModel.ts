/** Cálculos puros de la pantalla de una dependencia: la cadena del ciclo, el enlace más débil, los filtros y el resaltado. */
import type { EdgeDetail, EdgeNamedCount, EdgeSite, EdgeUse } from '@/types/codeEdgeDetail';

export function shortName(name: string): string {
  return name.split('.').slice(-1)[0] ?? name;
}

export interface ChainLink {
  source: string;
  target: string;
  imports: number | null;
  isMain: boolean;
}

/** A → B y, si B llega a A, cada salto del camino de vuelta: la cadena completa del ciclo. */
export function chainLinks(detail: EdgeDetail): ChainLink[] {
  const main: ChainLink = { source: detail.source, target: detail.target, imports: detail.imports, isMain: true };
  if (!detail.back.exists) return [main];
  return [main, ...detail.back.hops.map((hop) => ({ source: hop.source, target: hop.target, imports: hop.imports, isMain: false }))];
}

/** El enlace de la cadena con menos imports (el primero si empatan); sin ciclo no hay nada que cortar. */
export function weakestLink(links: readonly ChainLink[]): ChainLink | null {
  if (links.length < 2) return null;
  let best: ChainLink | null = null;
  for (const link of links) {
    if (link.imports === null) continue;
    if (best === null || link.imports < (best.imports ?? Infinity)) best = link;
  }
  return best;
}

export function totalUses(symbols: readonly EdgeNamedCount[]): number {
  return symbols.reduce((sum, symbol) => sum + symbol.count, 0);
}

/** «object.models.obj_mstr» (como lo lista «Qué se importa») → «obj_mstr», el nombre con que se escribe en el código. */
function localName(symbol: string): string {
  return shortName(symbol);
}

/** ¿Este import trae (o usa) el nombre elegido? Sin nombre elegido, todos. */
export function siteMatches(site: EdgeSite, symbol: string | null): boolean {
  if (symbol === null) return true;
  const local = localName(symbol);
  return site.names.some((name) => name === symbol || name === local) || site.uses.some((use) => use.name === symbol || use.name === local);
}

export function visibleUses(site: EdgeSite, symbol: string | null): EdgeUse[] {
  if (symbol === null) return site.uses;
  const local = localName(symbol);
  return site.uses.filter((use) => use.name === symbol || use.name === local);
}

/** «apis/notifications/services/engine.py» → nombre y carpeta (con la barra final). */
export function splitPath(file: string): { name: string; dir: string } {
  const cut = file.lastIndexOf('/');
  return cut < 0 ? { name: file, dir: '' } : { name: file.slice(cut + 1), dir: file.slice(0, cut + 1) };
}

export interface CodeToken {
  text: string;
  kind: 'kw' | 'name' | 'plain';
}

const KEYWORDS: ReadonlySet<string> = new Set(['from', 'import', 'as']);

/** Parte una línea de import en palabras clave, nombres importados y el resto, para colorearla. */
export function tokenizeLine(line: string, names: ReadonlySet<string>): CodeToken[] {
  return line.split(/([A-Za-z_][A-Za-z0-9_]*)/).filter((part) => part !== '').map((part): CodeToken => {
    if (KEYWORDS.has(part)) return { text: part, kind: 'kw' };
    return names.has(part) ? { text: part, kind: 'name' } : { text: part, kind: 'plain' };
  });
}

export interface UsePart {
  text: string;
  isName: boolean;
}

/** La línea de un uso partida para resaltar el nombre importado (solo palabras completas). */
export function highlightName(line: string, name: string): UsePart[] {
  return line.split(/([A-Za-z_][A-Za-z0-9_]*)/).filter((part) => part !== '').map((part) => ({ text: part, isName: part === name }));
}
