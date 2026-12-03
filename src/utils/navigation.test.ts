import { describe, expect, it } from 'vitest';
import { isNavigationLinkActive, navigationArea, serviceTabSearch } from './navigation';

describe('pestañas de la ficha de servicio (B3)', () => {
  it('fija la pestaña y descarta los filtros q y type de la anterior', () => {
    expect(serviceTabSearch('tab=notes&type=modulo&q=ticket', 'endpoints')).toBe('tab=endpoints');
    expect(serviceTabSearch(undefined, 'notes')).toBe('tab=notes');
  });
  it('una nota abierta desde la ficha deja activo Servicios; desde la lista global, Documentación Técnica', () => {
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev', search: 'from=helpdesk' }, { screen: 'services', env: 'dev' })).toBe(true);
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev', search: 'from=helpdesk' }, technical)).toBe(false);
    expect(isNavigationLinkActive({ screen: 'note', env: 'dev' }, technical)).toBe(true);
  });
  it('conserva el resto de parámetros', () => {
    expect(serviceTabSearch('sort=path&q=x', 'dependencies')).toBe('sort=path&tab=dependencies');
  });
});

describe('separación de documentación', () => {
  it('endpoints y notas quedan en técnica; manuales y plantillas en su propia área', () => {
    for (const screen of ['endpoint', 'endpointDeps', 'note', 'technical'] as const) expect(navigationArea({ screen, env: 'dev' })).toBe('technical');
    for (const screen of ['guides', 'guide', 'guideRevision', 'templates', 'template', 'globalTemplates'] as const) expect(navigationArea({ screen, env: 'dev' })).toBe('globalGuides');
    expect(navigationArea({ screen: 'docs', env: 'dev' })).toBe('docs');
  });
});

const technical = { screen: 'technical', env: 'dev' } as const;
const manuals = { screen: 'globalGuides', env: 'dev' } as const;

it('mantiene Documentación Técnica activa con pestañas, filtros y servicio seleccionados', () => {
  for (const search of ['section=modules&service=helpdesk&q=atencion', 'section=notes', 'section=endpoints']) {
    expect(isNavigationLinkActive({ screen: 'technical', env: 'dev', search }, technical)).toBe(true);
  }
});

it('conserva el apartado activo durante la lectura de endpoints, notas y plantillas', () => {
  for (const screen of ['endpoint', 'endpointDeps', 'note'] as const) expect(isNavigationLinkActive({ screen, env: 'dev' }, technical)).toBe(true);
  for (const screen of ['globalTemplates', 'templates', 'template', 'guide'] as const) expect(isNavigationLinkActive({ screen, env: 'dev' }, manuals)).toBe(true);
});

it('un apartado no queda activo por estar en otro', () => {
  expect(isNavigationLinkActive({ screen: 'note', env: 'dev' }, manuals)).toBe(false);
  expect(isNavigationLinkActive({ screen: 'globalTemplates', env: 'dev' }, technical)).toBe(false);
  expect(isNavigationLinkActive({ screen: 'service', env: 'dev', slug: 'helpdesk' }, { screen: 'services', env: 'dev' })).toBe(true);
});
