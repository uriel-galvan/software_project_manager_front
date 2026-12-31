import type { HttpMethod } from '@/types/api';

/** Pestañas de la ficha de servicio. `calls` solo existe en un frontend. */
export type ServiceTab = 'summary' | 'endpoints' | 'calls' | 'dependencies' | 'architecture' | 'coverage' | 'docs' | 'admin';
export type DocsSection = 'guides' | 'notes';

export interface ServiceTabState {
  tab: ServiceTab;
  section: DocsSection;
}

interface ResolveInput {
  /** Valor de `?tab=` (acepta los nombres anteriores: code, guides, notes). */
  tab: string | null;
  /** Subvista de Documentación: `guides|notes`. */
  section: string | null;
  /** La ruta `/services/{slug}/guides` (anterior al rediseño) abre Documentación › Guías. */
  showGuides: boolean;
  isFrontend: boolean;
  canManage: boolean;
}

const TABS: readonly ServiceTab[] = ['summary', 'endpoints', 'calls', 'dependencies', 'architecture', 'coverage', 'docs', 'admin'];

/**
 * Qué pestaña muestra la ficha según la URL. Los enlaces guardados con los nombres anteriores
 * (`tab=code`, `tab=notes`…) siguen llegando al mismo contenido.
 */
export function resolveServiceTab(input: ResolveInput): ServiceTabState {
  const section: DocsSection = input.section === 'notes' ? 'notes' : 'guides';
  if (input.showGuides) return { tab: 'docs', section: 'guides' };

  switch (input.tab) {
    case 'code': return { tab: 'architecture', section };
    case 'guides': return { tab: 'docs', section: 'guides' };
    case 'notes': return { tab: 'docs', section: 'notes' };
    default: break;
  }
  const requested = TABS.find((tab) => tab === input.tab);
  // Un frontend no tiene endpoints propios: abre en «Llamadas»; un backend no tiene esa pestaña.
  if (!requested) return { tab: input.isFrontend ? 'calls' : 'summary', section };
  if (requested === 'calls' && !input.isFrontend) return { tab: 'endpoints', section };
  // La cobertura mide endpoints propios: un frontend no la tiene.
  if (requested === 'coverage' && input.isFrontend) return { tab: 'calls', section };
  if (requested === 'admin' && !input.canManage) return { tab: 'summary', section };
  return { tab: requested, section };
}

/** Valor de `?tab=` para una pestaña; la que se abre por omisión no ensucia la URL. */
export function tabParam(tab: ServiceTab, isFrontend: boolean): string | undefined {
  return tab === (isFrontend ? 'calls' : 'summary') ? undefined : tab;
}

/**
 * Búsqueda de la URL al cambiar de pestaña. Solo lleva la pestaña (y su subvista): los filtros de la
 * pestaña que se deja no se arrastran a la nueva.
 */
export function serviceTabSearch(tab: ServiceTab, isFrontend: boolean, section?: string): string | undefined {
  const params = new URLSearchParams();
  const value = tabParam(tab, isFrontend);
  if (value) params.set('tab', value);
  if (section) params.set('section', section);
  return params.toString() || undefined;
}

export interface MethodShare {
  method: HttpMethod;
  count: number;
  /** Porcentaje del total, para el ancho de la barra. */
  percent: number;
}

const METHOD_ORDER: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

/** Cuántos endpoints usan cada verbo, en el orden habitual; los verbos sin endpoints no aparecen. */
export function methodShares(counts: Record<string, number>): MethodShare[] {
  const total = METHOD_ORDER.reduce((sum, method) => sum + (counts[method] ?? 0), 0);
  if (total === 0) return [];
  return METHOD_ORDER.filter((method) => (counts[method] ?? 0) > 0).map((method) => ({
    method,
    count: counts[method] ?? 0,
    percent: ((counts[method] ?? 0) / total) * 100,
  }));
}
