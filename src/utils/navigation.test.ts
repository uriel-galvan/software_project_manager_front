import { describe, expect, it } from 'vitest';
import type { Me } from '@/types/api';
import { canSeeDocumentar, isNavigationLinkActive, navigationArea, serviceTabSearch } from './navigation';

const services = { screen: 'services', env: 'dev' } as const;
const notes = { screen: 'technical', env: 'dev' } as const;
const manuals = { screen: 'globalGuides', env: 'dev' } as const;
const people = { screen: 'access', env: 'dev', search: 'tab=people' } as const;
const mcp = { screen: 'access', env: 'dev', search: 'tab=connections' } as const;

describe('pestañas de la ficha de servicio (B3)', () => {
  it('fija la pestaña y descarta los filtros q y type de la anterior', () => {
    expect(serviceTabSearch('tab=notes&type=modulo&q=ticket', 'endpoints')).toBe('tab=endpoints');
    expect(serviceTabSearch(undefined, 'notes')).toBe('tab=notes');
  });
  it('conserva el resto de parámetros', () => {
    expect(serviceTabSearch('sort=path&q=x', 'dependencies')).toBe('sort=path&tab=dependencies');
  });
});

describe('Explorar APIs: Servicios y Notas técnicas (F1)', () => {
  it('una nota abierta desde la ficha deja activo Servicios; desde la lista, Notas técnicas', () => {
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev', search: 'from=helpdesk' }, services)).toBe(true);
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev', search: 'from=helpdesk' }, notes)).toBe(false);
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev' }, notes)).toBe(true);
  });
  it('los endpoints son parte de su servicio, ya no de un apartado aparte', () => {
    for (const screen of ['service', 'endpoint', 'endpointDeps', 'data', 'dataModule'] as const) {
      expect(navigationArea({ screen, env: 'dev' })).toBe('services');
    }
    expect(isNavigationLinkActive({ screen: 'endpoint', env: 'dev' }, notes)).toBe(false);
  });
  it('la lista de notas conserva su apartado con filtros', () => {
    for (const search of ['service=helpdesk&q=atencion', 'type=modulo', 'type=all']) {
      expect(isNavigationLinkActive({ screen: 'technical', env: 'dev', search }, notes)).toBe(true);
    }
  });
});

describe('Manuales y Guías, Documentar e Inicio', () => {
  it('guías y plantillas quedan en su propio apartado', () => {
    for (const screen of ['guides', 'guide', 'guideRevision', 'templates', 'template', 'globalTemplates'] as const) {
      expect(navigationArea({ screen, env: 'dev' })).toBe('globalGuides');
    }
    for (const screen of ['globalTemplates', 'templates', 'template', 'guide'] as const) {
      expect(isNavigationLinkActive({ screen, env: 'dev' }, manuals)).toBe(true);
    }
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev' }, manuals)).toBe(false);
  });
  it('Documentar e Inicio son apartados propios', () => {
    expect(navigationArea({ screen: 'docs', env: 'dev' })).toBe('docs');
    expect(navigationArea({ screen: 'home', env: 'dev' })).toBe('home');
  });
});

describe('Administración: Personas y accesos / Conexiones MCP', () => {
  it('comparten pantalla y se distinguen por su pestaña', () => {
    expect(isNavigationLinkActive({ screen: 'access', env: 'dev' }, people)).toBe(true);
    expect(isNavigationLinkActive({ screen: 'access', env: 'dev', search: 'tab=people' }, mcp)).toBe(false);
    expect(isNavigationLinkActive({ screen: 'access', env: 'dev', search: 'tab=connections' }, mcp)).toBe(true);
    expect(isNavigationLinkActive({ screen: 'access', env: 'dev', search: 'tab=activity' }, mcp)).toBe(true);
    expect(isNavigationLinkActive({ screen: 'access', env: 'dev', search: 'tab=activity' }, people)).toBe(false);
    expect(isNavigationLinkActive({ screen: 'services', env: 'dev' }, people)).toBe(false);
  });
});

describe('quién ve «Documentar»', () => {
  const me = (partial: Partial<Me>): Me => ({ authenticated: true, ...partial });
  it('la administración del hub y quien tiene SERVICE.DOCUMENT en algún servicio', () => {
    expect(canSeeDocumentar(me({ permissions: ['HUB.ADMIN'] }))).toBe(true);
    expect(canSeeDocumentar(me({ services: { crm: ['SERVICE.READ'], erp: ['SERVICE.READ', 'SERVICE.DOCUMENT'] } }))).toBe(true);
  });
  it('quien solo lee, o aún no se sabe quién es, no lo ve', () => {
    expect(canSeeDocumentar(me({ services: { crm: ['SERVICE.READ'] } }))).toBe(false);
    expect(canSeeDocumentar(me({}))).toBe(false);
    expect(canSeeDocumentar(null)).toBe(false);
  });
});
