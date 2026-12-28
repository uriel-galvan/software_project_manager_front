/** Búsqueda global (servicios, endpoints y guías) compartida por la paleta Ctrl+K y el buscador de Inicio. */
import { useEffect, useState } from 'react';
import { fetchGuides } from '@/api/guides.api';
import { fetchSearch } from '@/api/registry.api';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import type { EndpointSummary, Environment } from '@/types/api';
import type { GuideSearchHit, GuideSummary } from '@/types/guides';
import type { ServiceRow } from '@/types/ui';

export type SearchScope = 'all' | 'services' | 'endpoints' | 'guides';

const DEBOUNCE_MS = 250;

export interface SearchState {
  /** Texto ya sin espacios sobrantes. */
  query: string;
  /** El usuario sigue escribiendo: aún no se pidió nada. */
  isDebouncing: boolean;
  isLoading: boolean;
  services: ServiceRow[];
  endpoints: AsyncState<EndpointSummary[]>;
  guides: AsyncState<Array<GuideSummary | GuideSearchHit>>;
  /** Total de resultados ya cargados en los grupos visibles. */
  count: number;
}

interface SearchOptions {
  environment: Environment;
  rows: readonly ServiceRow[];
  scope?: SearchScope;
  /** Limita endpoints y guías a un servicio (la paleta lo ofrece; Inicio no). */
  service?: string;
  limit: number;
}

export function useSearch(query: string, options: SearchOptions): SearchState {
  const { environment, rows, scope = 'all', service = '', limit } = options;
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  const wantsEndpoints = scope === 'all' || scope === 'endpoints';
  const wantsGuides = scope === 'all' || scope === 'guides';
  const wantsServices = (scope === 'all' || scope === 'services') && !service;

  const endpoints = useAsync(async (signal) => {
    if (!debounced || !wantsEndpoints) return [];
    return (await fetchSearch(debounced, environment, limit, signal, service || undefined)).results;
  }, [debounced, environment, service, wantsEndpoints, limit]);
  const guides = useAsync((signal) => debounced && wantsGuides
    ? fetchGuides({ q: debounced, environment, service: service || undefined, limit }, signal)
    : Promise.resolve([]),
  [debounced, environment, service, wantsGuides, limit]);

  const needle = debounced.toLowerCase();
  const services = wantsServices && needle
    ? rows.filter((row) => `${row.name} ${row.slug}`.toLowerCase().includes(needle)).slice(0, limit)
    : [];

  const isDebouncing = query.trim() !== debounced;
  const isLoading = isDebouncing || endpoints.isLoading || guides.isLoading;
  const count = services.length + (endpoints.data?.length ?? 0) + (guides.data?.length ?? 0);
  return { query: debounced, isDebouncing, isLoading, services, endpoints, guides, count };
}
