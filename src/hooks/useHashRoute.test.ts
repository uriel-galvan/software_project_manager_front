import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash } from './useHashRoute';
import type { Route } from '@/types/ui';

function roundTrip(route: Route): Route {
  return parseHash(`#${routeToHash(route)}`);
}

describe('navegación del rediseño', () => {
  it('separa técnica y plantillas globales sin cambiar las rutas anteriores', () => {
    for (const screen of ['technical', 'globalTemplates'] as const) {
      const route: Route = { screen, env: 'dev' };
      expect(roundTrip(route)).toEqual(route);
    }
  });
  it('conserva filtros y pestañas al compartir, sin incorporarlos al slug', () => {
    const route: Route = { screen: 'service', env: 'dev', slug: 'helpdesk', search: 'tab=admin&q=tickets' };
    expect(roundTrip(route)).toEqual(route);
    expect(parseHash('#/dev/notes/helpdesk/crear-ticket?q=solicitud')).toMatchObject({ noteSlug: 'helpdesk/crear-ticket', search: 'q=solicitud' });
  });
});

describe('rutas de guías', () => {
  it('lista global por entorno, independiente de las guías de un servicio', () => {
    const route: Route = { screen: 'globalGuides', env: 'staging' };
    expect(routeToHash(route)).toBe('/staging/guides');
    expect(roundTrip(route)).toEqual(route);
  });

  it('lista de guías de un servicio', () => {
    const route: Route = { screen: 'guides', env: 'prod', slug: 'crm' };
    expect(routeToHash(route)).toBe('/prod/services/crm/guides');
    expect(roundTrip(route)).toEqual(route);
  });

  it('detalle de una guía por slug', () => {
    const route: Route = { screen: 'guide', env: 'dev', slug: 'crm', guideSlug: 'alta-cliente' };
    expect(routeToHash(route)).toBe('/dev/services/crm/guides/alta-cliente');
    expect(roundTrip(route)).toEqual(route);
  });

  it('vista previa de una revisión: el enlace que emite el MCP', () => {
    const mcp = '#/prod/services/helpdesk/guides/crear-ticket/revisions/3';
    expect(parseHash(mcp)).toEqual({
      screen: 'guideRevision',
      env: 'prod',
      slug: 'helpdesk',
      guideSlug: 'crear-ticket',
      revision: 3,
    });
    expect(`#${routeToHash(parseHash(mcp))}`).toBe(mcp);
  });

  it('un número de revisión inválido cae al detalle de la guía', () => {
    for (const bad of ['0', '-1', 'x', '1.5']) {
      expect(parseHash(`#/prod/services/crm/guides/g/revisions/${bad}`)).toMatchObject({
        screen: 'guide',
        guideSlug: 'g',
      });
    }
  });

  it('un % suelto en el slug no rompe el router', () => {
    expect(parseHash('#/prod/services/crm/guides/50%')).toMatchObject({
      screen: 'guide',
      guideSlug: '50%',
    });
  });

  it('el slug se codifica y vuelve igual', () => {
    const route: Route = { screen: 'guide', env: 'prod', slug: 'crm', guideSlug: 'a b/c' };
    expect(roundTrip(route)).toEqual(route);
  });
});

describe('las rutas existentes siguen igual', () => {
  it('servicio, endpoint y dependencias', () => {
    expect(parseHash('#/prod/services/crm')).toEqual({
      screen: 'service',
      env: 'prod',
      slug: 'crm',
    });
    expect(parseHash('#/dev/services/crm/endpoints/7')).toEqual({
      screen: 'endpoint',
      env: 'dev',
      slug: 'crm',
      endpointId: 7,
    });
    expect(parseHash('#/dev/services/crm/endpoints/7/dependencies').screen).toBe('endpointDeps');
  });

  it('pantallas globales y valor por defecto', () => {
    expect(parseHash('#/prod/_documentacion').screen).toBe('docs');
    expect(parseHash('#/prod/_accesos')).toEqual({ screen: 'access', env: 'prod' });
    expect(routeToHash({ screen: 'access', env: 'dev' })).toBe('/dev/_accesos');
    expect(parseHash('').screen).toBe('services');
    expect(parseHash('#/staging/services')).toEqual({ screen: 'services', env: 'staging' });
  });
});
it('distingue plantillas de hub y de servicio y conserva la versión al copiar el enlace', () => {
  const list = '#/dev/services/helpdesk/templates';
  expect(parseHash(list)).toEqual({ screen: 'templates', env: 'dev', slug: 'helpdesk' });
  expect('#' + routeToHash(parseHash(list))).toBe(list);
  for (const scope of ['hub', 'service']) {
    const hash = `${list}/${scope}/manual/versions/2`;
    expect(parseHash(hash)).toEqual({
      screen: 'template', env: 'dev', slug: 'helpdesk', templateScope: scope, templateSlug: 'manual', templateVersion: 2,
    });
    expect('#' + routeToHash(parseHash(hash))).toBe(hash);
  }
});
