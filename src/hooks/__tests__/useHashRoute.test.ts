import { describe, expect, it } from 'vitest';

import { parseHash, routeToHash } from '@/hooks/useHashRoute';
import type { Route } from '@/types/ui';

describe('rutas existentes', () => {
  it('ida y vuelta de las pantallas de antes', () => {
    const routes: Route[] = [
      { screen: 'services', env: 'prod' },
      { screen: 'service', env: 'dev', slug: 'crm' },
      { screen: 'endpoint', env: 'staging', slug: 'crm', endpointId: 42 },
      { screen: 'endpointDeps', env: 'prod', slug: 'crm', endpointId: 42 },
      { screen: 'states', env: 'prod' },
      { screen: 'system', env: 'dev' },
      { screen: 'docs', env: 'prod' },
    ];
    for (const route of routes) {
      expect(parseHash(`#${routeToHash(route)}`)).toEqual(route);
    }
  });

  it('las URLs viejas siguen significando lo mismo', () => {
    expect(parseHash('#/prod/services/crm')).toEqual({ screen: 'service', env: 'prod', slug: 'crm' });
    expect(parseHash('#/prod/services/crm/endpoints/7')).toEqual({
      screen: 'endpoint',
      env: 'prod',
      slug: 'crm',
      endpointId: 7,
    });
    expect(parseHash('#/prod/services/crm/endpoints/7/dependencies')).toEqual({
      screen: 'endpointDeps',
      env: 'prod',
      slug: 'crm',
      endpointId: 7,
    });
    expect(parseHash('#/dev/_documentacion')).toEqual({ screen: 'docs', env: 'dev' });
    expect(parseHash('')).toEqual({ screen: 'services', env: 'prod' });
    expect(parseHash('#/nowhere')).toEqual({ screen: 'services', env: 'prod' });
  });

  it('un id de endpoint que no es número cae en la ficha del servicio', () => {
    expect(parseHash('#/prod/services/crm/endpoints/abc')).toEqual({
      screen: 'service',
      env: 'prod',
      slug: 'crm',
    });
  });
});

describe('rutas de guías', () => {
  it('lista, detalle y revisión, con ida y vuelta', () => {
    const routes: Route[] = [
      { screen: 'guides', env: 'prod', slug: 'crm' },
      { screen: 'guide', env: 'dev', slug: 'crm', guideSlug: 'alta-de-clientes' },
      { screen: 'guideRevision', env: 'staging', slug: 'crm', guideSlug: 'alta-de-clientes', revision: 3 },
    ];
    expect(routes.map(routeToHash)).toEqual([
      '/prod/services/crm/guides',
      '/dev/services/crm/guides/alta-de-clientes',
      '/staging/services/crm/guides/alta-de-clientes/revisions/3',
    ]);
    for (const route of routes) {
      expect(parseHash(`#${routeToHash(route)}`)).toEqual(route);
    }
  });

  it('la preview_url que devuelve el MCP abre la revisión', () => {
    // Tal cual la arma `revisions.preview_url` del backend: `{front}/#/prod/services/{slug}/guides/{guía}/revisions/{n}`.
    const hash = new URL('http://localhost:5174/#/prod/services/crm/guides/alta-de-clientes/revisions/2').hash;
    expect(parseHash(hash)).toEqual({
      screen: 'guideRevision',
      env: 'prod',
      slug: 'crm',
      guideSlug: 'alta-de-clientes',
      revision: 2,
    });
  });

  it('una revisión inválida o incompleta cae en la ficha de la guía, no en la lista', () => {
    const guide = { screen: 'guide', env: 'prod', slug: 'crm', guideSlug: 'g' };
    expect(parseHash('#/prod/services/crm/guides/g/revisions')).toEqual(guide);
    expect(parseHash('#/prod/services/crm/guides/g/revisions/abc')).toEqual(guide);
    expect(parseHash('#/prod/services/crm/guides/g/revisions/0')).toEqual(guide);
    expect(parseHash('#/prod/services/crm/guides/g/revisions/-1')).toEqual(guide);
    expect(parseHash('#/prod/services/crm/guides/g/revisions/1.5')).toEqual(guide);
    expect(parseHash('#/prod/services/crm/guides/g/otra-cosa')).toEqual(guide);
  });

  it('con barra final o sin entorno sigue resolviendo', () => {
    expect(parseHash('#/prod/services/crm/guides/')).toEqual({ screen: 'guides', env: 'prod', slug: 'crm' });
    expect(parseHash('#/prod/services/crm/guides/g/revisions/2/')).toMatchObject({
      screen: 'guideRevision',
      revision: 2,
    });
  });
});
