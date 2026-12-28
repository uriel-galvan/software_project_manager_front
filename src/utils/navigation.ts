import { PERMISSION } from '@/utils/permissions';
import type { Me } from '@/types/api';
import type { Route, ScreenName } from '@/types/ui';

/**
 * Apartado del menú lateral al que pertenece una ruta. Los endpoints, los datos y las notas
 * abiertas desde una ficha son parte de Servicios; la lista de notas y la nota suelta, de Notas técnicas.
 */
export function navigationArea(route: Route): ScreenName {
  // Una nota abierta desde la ficha de un servicio pertenece a Servicios, no a la lista de notas.
  if (route.screen === 'note' && new URLSearchParams(route.search).has('from')) return 'services';
  if (['data', 'dataModule', 'endpoint', 'endpointDeps', 'service'].includes(route.screen)) return 'services';
  if (['technical', 'note'].includes(route.screen)) return 'technical';
  if (['globalGuides', 'guides', 'guide', 'guideRevision', 'globalTemplates', 'templates', 'template'].includes(route.screen)) return 'globalGuides';
  return route.screen;
}

/** Pestañas de Administración que cuelgan de «Conexiones MCP»; el resto de `access` es «Personas y accesos». */
const MCP_ACCESS_TABS = ['connections', 'activity'];

function accessTabIsMcp(route: Route): boolean {
  return MCP_ACCESS_TABS.includes(new URLSearchParams(route.search).get('tab') ?? '');
}

/**
 * El menú tiene un solo nivel: filtros, pestañas y páginas de detalle conservan
 * activo el apartado al que pertenecen. Los dos enlaces de Administración comparten pantalla
 * (`access`) y se distinguen por su pestaña.
 */
export function isNavigationLinkActive(route: Route, target: Route): boolean {
  if (target.screen === 'access') {
    return route.screen === 'access' && accessTabIsMcp(route) === accessTabIsMcp(target);
  }
  return navigationArea(route) === target.screen;
}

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

/**
 * «Documentar» solo se ofrece a quien puede entregar documentación: administración del hub o
 * permiso `SERVICE.DOCUMENT` en algún servicio. Solo decide si el enlace aparece; el backend sigue
 * siendo quien autoriza cada entrega.
 */
export function canSeeDocumentar(me: Me | null): boolean {
  if (!me) return false;
  if (me.permissions?.includes(PERMISSION.HUB_ADMIN)) return true;
  return Object.values(me.services ?? {}).some((codes) => codes.includes(PERMISSION.SERVICE_DOCUMENT));
}
