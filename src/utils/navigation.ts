import type { Route, ScreenName } from '@/types/ui';

export function navigationArea(route: Route): ScreenName {
  // Una nota abierta desde la ficha de un servicio pertenece a Servicios, no a Documentación Técnica.
  if (route.screen === 'note' && new URLSearchParams(route.search).has('from')) return 'services';
  if (route.screen === 'data' || route.screen === 'dataModule') return 'services';
  if (['technical', 'endpoint', 'endpointDeps', 'note'].includes(route.screen)) return 'technical';
  if (['globalGuides', 'guides', 'guide', 'guideRevision', 'globalTemplates', 'templates', 'template'].includes(route.screen)) return 'globalGuides';
  return route.screen === 'service' ? 'services' : route.screen;
}

/**
 * El menú tiene un solo nivel: filtros, pestañas y páginas de detalle conservan
 * activo el apartado al que pertenecen.
 */
/**
 * Búsqueda de la ficha de un servicio al cambiar de pestaña. `q` y `type` son filtros de la
 * pestaña que se deja (endpoints o notas): se descartan para no filtrar la nueva por accidente.
 */
export function serviceTabSearch(current: string | undefined, tab: string): string {
  const params = new URLSearchParams(current);
  params.delete('q');
  params.delete('type');
  params.set('tab', tab);
  return params.toString();
}

export function isNavigationLinkActive(route: Route, target: Route): boolean {
  return navigationArea(route) === target.screen;
}
