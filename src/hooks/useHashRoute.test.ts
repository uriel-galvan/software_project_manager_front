import { describe, expect, it } from 'vitest';
import { notesListRoute, parseHash, routeToHash } from './useHashRoute';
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

describe('una sola página de notas (B2)', () => {
  it('/notes es la lista única de notas técnicas', () => {
    expect(parseHash('#/dev/notes')).toEqual({ screen: 'technical', env: 'dev' });
  });
  it('/services/<slug>/notes abre Documentación › Notas de la ficha del servicio', () => {
    expect(parseHash('#/prod/services/helpdesk/notes')).toEqual({ screen: 'service', env: 'prod', slug: 'helpdesk', search: 'tab=docs&section=notes' });
    expect(`#${routeToHash(parseHash('#/prod/services/helpdesk/notes'))}`).toBe('#/prod/services/helpdesk?tab=docs&section=notes');
  });
  it('los filtros del enlace se suman al alias y mandan sobre él', () => {
    expect(parseHash('#/dev/notes?q=ticket')).toEqual({ screen: 'technical', env: 'dev', search: 'q=ticket' });
    expect(parseHash('#/dev/services/helpdesk/notes?q=ticket&type=modulo')).toMatchObject({ screen: 'service', search: 'tab=docs&section=notes&q=ticket&type=modulo' });
  });
  it('la nota abierta desde una ficha conserva su origen', () => {
    expect(parseHash('#/dev/notes/helpdesk/nota-0?from=helpdesk')).toMatchObject({ screen: 'note', noteSlug: 'helpdesk/nota-0', search: 'from=helpdesk' });
  });
  it('el enlace de Módulos de antes abre la lista de notas filtrada por módulo', () => {
    const route = parseHash('#/dev/technical?section=modules&service=helpdesk');
    expect(route).toEqual({ screen: 'technical', env: 'dev', search: 'service=helpdesk&type=modulo' });
    expect(`#${routeToHash(route)}`).toBe('#/dev/notes?service=helpdesk&type=modulo');
  });
  it('la nota individual conserva su ruta', () => {
    expect(parseHash('#/dev/notes/helpdesk/crear-ticket')).toMatchObject({ screen: 'note', noteSlug: 'helpdesk/crear-ticket' });
  });
  it('notesListRoute produce la ruta canónica', () => {
    expect(routeToHash(notesListRoute('dev', 'helpdesk'))).toBe('/dev/notes?service=helpdesk');
    expect(routeToHash(notesListRoute('dev'))).toBe('/dev/notes');
  });
});

describe('Documentación Técnica se reparte entre Servicios y Notas técnicas (F1)', () => {
  it('/technical sin más redirige a Servicios', () => {
    expect(parseHash('#/dev/technical')).toEqual({ screen: 'services', env: 'dev' });
    expect(parseHash('#/prod/technical?section=endpoints')).toEqual({ screen: 'services', env: 'prod' });
  });
  it('el enlace de endpoints de un servicio abre su ficha, con su pestaña', () => {
    expect(parseHash('#/dev/technical?section=endpoints&service=helpdesk')).toEqual({ screen: 'service', env: 'dev', slug: 'helpdesk' });
    expect(parseHash('#/dev/technical?service=helpdesk&tab=contract')).toEqual({ screen: 'service', env: 'dev', slug: 'helpdesk', search: 'tab=contract' });
  });
  it('el enlace de notas conserva sus filtros en la lista de notas', () => {
    expect(parseHash('#/dev/technical?section=notes&service=helpdesk&q=ticket')).toEqual({ screen: 'technical', env: 'dev', search: 'service=helpdesk&q=ticket' });
    expect(parseHash('#/dev/technical?section=notes')).toEqual({ screen: 'technical', env: 'dev' });
  });
  it('el módulo no pisa un filtro de tipo que ya traía el enlace', () => {
    expect(parseHash('#/dev/technical?section=modules&type=all')).toEqual({ screen: 'technical', env: 'dev', search: 'type=all' });
  });
  it('Inicio tiene su propia ruta', () => {
    expect(routeToHash({ screen: 'home', env: 'staging' })).toBe('/staging/home');
    expect(parseHash('#/staging/home')).toEqual({ screen: 'home', env: 'staging' });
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
    expect(parseHash('#/prod/_registro')).toEqual({ screen: 'registry', env: 'prod' });
    expect(routeToHash({ screen: 'registry', env: 'dev' })).toBe('/dev/_registro');
    expect(parseHash('#/prod/_ayuda?term=coverage')).toEqual({ screen: 'help', env: 'prod', search: 'term=coverage' });
    expect(routeToHash({ screen: 'help', env: 'dev', search: 'term=coverage' })).toBe('/dev/_ayuda?term=coverage');
    expect(parseHash('')).toEqual({ screen: 'home', env: 'prod' });
    expect(parseHash('#/dev')).toEqual({ screen: 'home', env: 'dev' });
    expect(parseHash('#/dev/lo-que-no-existe')).toEqual({ screen: 'services', env: 'dev' });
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
