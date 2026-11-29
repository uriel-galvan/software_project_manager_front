/**
 * Routing por hash. La URL es el estado compartible: `#/prod/services/crm`
 * se pega en Slack y abre exactamente la misma vista.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Environment } from '@/types/api';
import type { Route, ScreenName } from '@/types/ui';

const ENVIRONMENTS: readonly Environment[] = ['dev', 'staging', 'prod'];
const DEFAULT_ENV: Environment = 'prod';

export function isEnvironment(value: string): value is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(value);
}

export function routeToHash(route: Route): string {
  const base = `/${route.env}`;
  switch (route.screen) {
    case 'states':
      return `${base}/_estados`;
    case 'system':
      return `${base}/_sistema`;
    case 'docs':
      return `${base}/_documentacion`;
    case 'guidesHub':
      return `${base}/_guias`;
    case 'service':
      return `${base}/services/${route.slug}`;
    case 'endpoint':
      return `${base}/services/${route.slug}/endpoints/${route.endpointId}`;
    case 'endpointDeps':
      return `${base}/services/${route.slug}/endpoints/${route.endpointId}/dependencies`;
    case 'guides':
      return `${base}/services/${route.slug}/guides${originQuery(route)}`;
    case 'guide':
      return `${base}/services/${route.slug}/guides/${route.guideSlug}${originQuery(route)}`;
    case 'guideRevision':
      return `${base}/services/${route.slug}/guides/${route.guideSlug}/revisions/${route.revision}${originQuery(route)}`;
    default:
      return `${base}/services`;
  }
}

/** Las pantallas de guías recuerdan que se llegó desde la pantalla global «Guías». */
const FROM_HUB_QUERY = '?desde=guias';

function originQuery(route: Route): string {
  return route.from === 'guidesHub' ? FROM_HUB_QUERY : '';
}

export function parseHash(hash: string): Route {
  const [path = '', query = ''] = hash.split('?');
  const parts = path.replace(/^#?\/?/, '').split('/').filter(Boolean);
  const env = parts[0] && isEnvironment(parts[0]) ? parts[0] : DEFAULT_ENV;

  if (parts[1] === '_estados') return { screen: 'states', env };
  if (parts[1] === '_sistema') return { screen: 'system', env };
  if (parts[1] === '_documentacion') return { screen: 'docs', env };
  if (parts[1] === '_guias') return { screen: 'guidesHub', env };

  if (parts[1] === 'services' && parts[2]) {
    const slug = parts[2];
    if (parts[3] === 'endpoints' && parts[4]) {
      const endpointId = Number(parts[4]);
      const screen: ScreenName = parts[5] === 'dependencies' ? 'endpointDeps' : 'endpoint';
      if (Number.isFinite(endpointId)) return { screen, env, slug, endpointId };
    }
    if (parts[3] === 'guides') {
      const route = parseGuidesRoute(env, slug, parts);
      return new URLSearchParams(query).get('desde') === 'guias' ? { ...route, from: 'guidesHub' } : route;
    }
    return { screen: 'service', env, slug };
  }

  return { screen: 'services', env };
}

/**
 * `…/guides`, `…/guides/<guía>` y `…/guides/<guía>/revisions/<n>`. La última es la
 * `preview_url` que devuelve el MCP, así que no cambia sin cambiar también el backend.
 * Una revisión que no es un entero positivo cae en la ficha de la guía.
 */
function parseGuidesRoute(env: Environment, slug: string, parts: string[]): Route {
  const guideSlug = parts[4];
  if (!guideSlug) return { screen: 'guides', env, slug };
  if (parts[5] === 'revisions' && parts[6]) {
    const revision = Number(parts[6]);
    if (Number.isInteger(revision) && revision > 0) {
      return { screen: 'guideRevision', env, slug, guideSlug, revision };
    }
  }
  return { screen: 'guide', env, slug, guideSlug };
}

export interface HashRouter {
  route: Route;
  navigate: (route: Route) => void;
  setEnvironment: (env: Environment) => void;
}

export function useHashRoute(): HashRouter {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    // Entrar sin hash deja una URL que no dice nada: se estampa la ruta
    // resuelta para que copiar el enlace sirva desde el primer segundo.
    if (!window.location.hash) {
      window.history.replaceState(null, '', `#${routeToHash(route)}`);
    }
    const onHashChange = (): void => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigate = useCallback((next: Route): void => {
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
