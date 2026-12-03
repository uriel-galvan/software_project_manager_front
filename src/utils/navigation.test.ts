import { describe, expect, it } from 'vitest';
import { isNavigationLinkActive, navigationArea } from './navigation';

describe('separación de documentación', () => {
  it('endpoints y notas quedan en técnica; manuales y plantillas en su propia área', () => {
    for (const screen of ['endpoint', 'endpointDeps', 'notes', 'note', 'technical'] as const) expect(navigationArea({ screen, env: 'dev' })).toBe('technical');
    for (const screen of ['guides', 'guide', 'guideRevision', 'templates', 'template', 'globalTemplates'] as const) expect(navigationArea({ screen, env: 'dev' })).toBe('globalGuides');
    expect(navigationArea({ screen: 'docs', env: 'dev' })).toBe('docs');
  });
});

it('mantiene Módulos activo con filtros y servicio seleccionados', () => {
  expect(isNavigationLinkActive({ screen: 'technical', env: 'dev', search: 'section=modules&service=helpdesk&q=atencion' }, { screen: 'technical', env: 'dev', search: 'section=modules' }, true)).toBe(true);
});

it('conserva el contexto del subapartado durante la lectura', () => {
  for (const screen of ['endpoint', 'endpointDeps'] as const) expect(isNavigationLinkActive({ screen, env: 'dev' }, { screen: 'technical', env: 'dev' }, true)).toBe(true);
  expect(isNavigationLinkActive({ screen: 'template', env: 'dev' }, { screen: 'globalTemplates', env: 'dev' }, true)).toBe(true);
  expect(isNavigationLinkActive({ screen: 'note', env: 'dev' }, { screen: 'notes', env: 'dev' }, true)).toBe(true);
});
