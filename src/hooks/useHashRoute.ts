/**
 * Routing por hash. La URL es el estado compartible: `#/prod/services/crm`
 * se pega en Slack y abre exactamente la misma vista.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Environment } from '@/types/api';
import type { Route, ScreenName } from '@/types/ui';

export const ENVIRONMENTS: readonly Environment[] = ['dev', 'staging', 'prod'];
const DEFAULT_ENV: Environment = 'prod';

export function isEnvironment(value: string): value is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(value);
}

function routePath(route: Route): string {
  const base = `/${route.env}`;
  switch (route.screen) {
    case 'home':
      return `${base}/home`;
    // La lista de notas técnicas: `/technical` quedó como enlace antiguo (ver `legacyTechnicalRoute`).
    case 'technical':
      return `${base}/notes`;
    case 'globalTemplates':
      return `${base}/templates`;
    case 'states':
      return `${base}/_estados`;
    case 'system':
      return `${base}/_sistema`;
    case 'docs':
      return `${base}/_documentacion`;
    case 'access':
      return `${base}/_accesos`;
    case 'registry':
      return `${base}/_registro`;
    case 'help':
      return `${base}/_ayuda`;
    case 'globalGuides':
      return `${base}/guides`;
    case 'note':
      return `${base}/notes/${(route.noteSlug ?? '').split('/').map(encodeURIComponent).join('/')}`;
    case 'service':
      return `${base}/services/${route.slug}`;
    case 'endpoint':
      return `${base}/services/${route.slug}/endpoints/${route.endpointId}`;
    case 'endpointDeps':
      return `${base}/services/${route.slug}/endpoints/${route.endpointId}/dependencies`;
    case 'guides':
      return `${base}/services/${route.slug}/guides`;
    case 'guide':
      return `${base}/services/${route.slug}/guides/${encodeURIComponent(route.guideSlug ?? '')}`;
    case 'guideRevision':
      return (
        `${base}/services/${route.slug}/guides/${encodeURIComponent(route.guideSlug ?? '')}` +
        `/revisions/${route.revision}`
      );
    case 'data':
      return `${base}/services/${route.slug}/data`;
    case 'dataModule':
      return `${base}/services/${route.slug}/data/${encodeURIComponent(route.moduleKey ?? '')}`;
    case 'templates':
      return `${base}/services/${route.slug}/templates`;
    case 'template': {
      const template = `${base}/services/${route.slug}/templates/${route.templateScope}/${encodeURIComponent(route.templateSlug ?? '')}`;
      return route.templateVersion === undefined ? template : `${template}/versions/${route.templateVersion}`;
    }
    default:
      return `${base}/services`;
  }
}

export function routeToHash(route: Route): string {
  return routePath(route) + (route.search ? `?${route.search}` : '');
}

/** Un hash pegado a mano puede traer un `%` suelto: no debe romper el router. */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Ruta única de la lista global de notas técnicas: `#/{env}/notes`. */
export function notesListRoute(env: Environment, service?: string): Route {
  return service ? { screen: 'technical', env, search: new URLSearchParams({ service }).toString() } : { screen: 'technical', env };
}

function pathSegments(path: string): string[] {
  return path.replace(/^#?\/?/, '').split('/').filter(Boolean);
}

/** `#/{env}/technical` ya no es una pantalla: el rediseño la repartió entre Servicios y Notas técnicas. */
function isLegacyTechnicalPath(path: string): boolean {
  const parts = pathSegments(path);
  return parts.length === 2 && parts[1] === 'technical';
}

/**
 * Los enlaces compartidos de Documentación Técnica siguen abriendo algo útil: las notas
 * (`section=notes|modules`) van a la lista de notas; todo lo demás, a Servicios o a la ficha
 * del servicio que el enlace nombraba.
 */
function legacyTechnicalRoute(env: Environment, rawSearch: string): Route {
  const params = new URLSearchParams(rawSearch);
  const section = params.get('section');
  if (section === 'notes' || section === 'modules') {
    params.delete('section');
    if (section === 'modules' && !params.has('type')) params.set('type', 'modulo');
    const search = params.toString();
    return search ? { screen: 'technical', env, search } : { screen: 'technical', env };
  }
  const slug = params.get('service');
  if (!slug) return { screen: 'services', env };
  const tab = params.get('tab');
  return tab ? { screen: 'service', env, slug, search: new URLSearchParams({ tab }).toString() } : { screen: 'service', env, slug };
}

function parsePath(hash: string): Route {
  const parts = hash.replace(/^#?\/?/, '').split('/').filter(Boolean);
  const env = parts[0] && isEnvironment(parts[0]) ? parts[0] : DEFAULT_ENV;

  if (parts[1] === 'home') return { screen: 'home', env };
  // Entrar sin ruta (o solo con el entorno) abre Inicio.
  if (parts.length === 0 || (parts.length === 1 && parts[0] === env)) return { screen: 'home', env };
  if (parts[1] === 'templates') return { screen: 'globalTemplates', env };

  if (parts[1] === '_estados') return { screen: 'states', env };
  if (parts[1] === '_sistema') return { screen: 'system', env };
  if (parts[1] === '_documentacion') return { screen: 'docs', env };
  if (parts[1] === '_accesos') return { screen: 'access', env };
  if (parts[1] === '_registro') return { screen: 'registry', env };
  if (parts[1] === '_ayuda') return { screen: 'help', env };
  if (parts[1] === 'guides' && parts.length === 2) return { screen: 'globalGuides', env };
  if (parts[1] === 'notes') {
    // El slug de una nota lleva `/` (`servicio/archivo`): es todo lo que sigue a `notes`.
    if (parts.length === 2) return { screen: 'technical', env };
    return { screen: 'note', env, noteSlug: parts.slice(2).map(safeDecode).join('/') };
  }

  if (parts[1] === 'services' && parts[2]) {
    const slug = parts[2];
    if (parts[3] === 'templates') {
      const [, , , , templateScope, rawSlug, versionPath, rawVersion] = parts;
      if ((templateScope === 'hub' || templateScope === 'service') && rawSlug) {
        const route: Route = { screen: 'template', env, slug, templateScope, templateSlug: safeDecode(rawSlug) };
        const templateVersion = Number(rawVersion);
        if (versionPath === 'versions' && Number.isSafeInteger(templateVersion) && templateVersion > 0) {
          return { ...route, templateVersion };
        }
        return route;
      }
      return { screen: 'templates', env, slug };
    }
    if (parts[3] === 'endpoints' && parts[4]) {
      const endpointId = Number(parts[4]);
      const screen: ScreenName = parts[5] === 'dependencies' ? 'endpointDeps' : 'endpoint';
      if (Number.isFinite(endpointId)) return { screen, env, slug, endpointId };
    }
    if (parts[3] === 'data') {
      if (!parts[4]) return { screen: 'data', env, slug };
      return { screen: 'dataModule', env, slug, moduleKey: safeDecode(parts[4]) };
    }
    // Las notas de un servicio viven en su ficha (pestaña Notas).
    if (parts[3] === 'notes' && parts.length === 4) return { screen: 'service', env, slug, search: 'tab=docs&section=notes' };
    if (parts[3] === 'guides') {
      if (!parts[4]) return { screen: 'guides', env, slug };
      const guideSlug = safeDecode(parts[4]);
      if (parts[5] === 'revisions' && parts[6]) {
        const revision = Number(parts[6]);
        if (Number.isInteger(revision) && revision > 0) {
          return { screen: 'guideRevision', env, slug, guideSlug, revision };
        }
      }
      return { screen: 'guide', env, slug, guideSlug };
    }
    return { screen: 'service', env, slug };
  }

  return { screen: 'services', env };
}

export function parseHash(hash: string): Route {
  const queryStart = hash.indexOf('?');
  const path = queryStart < 0 ? hash : hash.slice(0, queryStart);
  const route = parsePath(path);
  if (isLegacyTechnicalPath(path)) {
    return legacyTechnicalRoute(route.env, queryStart < 0 ? '' : hash.slice(queryStart + 1));
  }
  // Los filtros del enlace mandan sobre los que trae la ruta de alias.
  let search = queryStart < 0 ? '' : hash.slice(queryStart + 1);
  if (route.search) {
    const merged = new URLSearchParams(route.search);
    new URLSearchParams(search).forEach((value, key) => merged.set(key, value));
    search = merged.toString();
  }
  return search ? { ...route, search } : route;
}

/**
 * Lee la ruta del hash. Si era un alias de la lista de notas, reescribe la URL a su forma
 * canónica (la página lee sus filtros de la URL, así que tienen que coincidir).
 */
function readRoute(): Route {
  return canonicalize().route;
}

function canonicalize(): { route: Route; rewritten: boolean } {
  const hash = window.location.hash;
  const route = parseHash(hash);
  const path = hash.split('?')[0];
  const isAlias = isLegacyTechnicalPath(path) || (route.screen === 'service' && path.endsWith('/notes'));
  if (isAlias) window.history.replaceState(null, '', `#${routeToHash(route)}`);
  return { route, rewritten: isAlias };
}

/** Los formularios pueden cancelar la navegación sin cambiar permisos ni contratos. */
function allowNavigation(next: Route): boolean {
  return window.dispatchEvent(new CustomEvent<Route>('hub:before-navigate', { cancelable: true, detail: next }));
}

export interface HashRouter {
  route: Route;
  navigate: (route: Route) => void;
  setEnvironment: (env: Environment) => void;
}

export function useHashRoute(): HashRouter {
  const [route, setRoute] = useState<Route>(readRoute);
  const current = useRef(route);

  useEffect(() => {
    // Entrar sin hash deja una URL que no dice nada: se estampa la ruta
    // resuelta para que copiar el enlace sirva desde el primer segundo.
    if (!window.location.hash) {
      window.history.replaceState(null, '', `#${routeToHash(route)}`);
    }
    const onHashChange = (): void => {
      const { route: next, rewritten } = canonicalize();
      if (rewritten) {
        // Quienes ya leyeron la URL vieja (filtros de la página) la releen en su forma canónica.
        window.dispatchEvent(new HashChangeEvent('hashchange'));
        return;
      }
      if (routeToHash(next) !== routeToHash(current.current) && !allowNavigation(next)) {
        window.history.replaceState(null, '', `#${routeToHash(current.current)}`);
        return;
      }
      current.current = next;
      setRoute(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback((next: Route): void => {
    if (!allowNavigation(next)) return;
    current.current = next;
    window.location.hash = routeToHash(next);
    setRoute(next);
    window.scrollTo(0, 0);
  }, []);

  const setEnvironment = useCallback(
    (env: Environment): void => {
      // El entorno no cambia de pantalla: la misma vista, otra población.
      navigate({ ...route, env });
    },
    [navigate, route],
  );

  return { route, navigate, setEnvironment };
}
