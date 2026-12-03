import type { Route, ScreenName } from '@/types/ui';

export function navigationArea(route: Route): ScreenName {
  if (['technical', 'endpoint', 'endpointDeps', 'notes', 'note'].includes(route.screen)) return 'technical';
  if (['globalGuides', 'guides', 'guide', 'guideRevision', 'globalTemplates', 'templates', 'template'].includes(route.screen)) return 'globalGuides';
  return route.screen === 'service' ? 'services' : route.screen;
}

/** Los filtros cambian resultados, pero conservan el apartado activo del menú. */
export function isNavigationLinkActive(route: Route, target: Route, child = false): boolean {
  if (!child) return navigationArea(route) === target.screen;
  if (target.screen === 'technical') {
    const section = new URLSearchParams(target.search).get('section') || 'endpoints';
    if (section === 'endpoints' && ['endpoint', 'endpointDeps'].includes(route.screen)) return true;
    return route.screen === 'technical' && (new URLSearchParams(route.search).get('section') || 'endpoints') === section;
  }
  if (target.screen === 'notes') return ['notes', 'note'].includes(route.screen)
    || (route.screen === 'technical' && new URLSearchParams(route.search).get('section') === 'notes');
  if (target.screen === 'globalTemplates') return ['globalTemplates', 'templates', 'template'].includes(route.screen);
  return route.screen === target.screen;
}
