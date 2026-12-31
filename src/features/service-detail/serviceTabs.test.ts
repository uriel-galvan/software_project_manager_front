import { describe, expect, it } from 'vitest';
import { methodShares, resolveServiceTab, serviceTabSearch, tabParam } from './serviceTabs';

const base = { tab: null, section: null, showGuides: false, isFrontend: false, canManage: false };

describe('resolveServiceTab', () => {
  it('abre en Resumen un backend y en Llamadas un frontend', () => {
    expect(resolveServiceTab(base).tab).toBe('summary');
    expect(resolveServiceTab({ ...base, isFrontend: true }).tab).toBe('calls');
  });

  it('respeta una pestaña explícita, también «Endpoints» en un frontend', () => {
    expect(resolveServiceTab({ ...base, tab: 'dependencies' }).tab).toBe('dependencies');
    expect(resolveServiceTab({ ...base, tab: 'endpoints', isFrontend: true }).tab).toBe('endpoints');
    expect(resolveServiceTab({ ...base, tab: 'summary', isFrontend: true }).tab).toBe('summary');
  });

  it('un backend no tiene «Llamadas»', () => {
    expect(resolveServiceTab({ ...base, tab: 'calls' }).tab).toBe('endpoints');
  });

  it('«Cobertura» existe en un backend y no en un frontend', () => {
    expect(resolveServiceTab({ ...base, tab: 'coverage' }).tab).toBe('coverage');
    expect(resolveServiceTab({ ...base, tab: 'coverage', isFrontend: true }).tab).toBe('calls');
  });

  it('«Ajustes» solo con permiso de administrar el servicio', () => {
    expect(resolveServiceTab({ ...base, tab: 'admin' }).tab).toBe('summary');
    expect(resolveServiceTab({ ...base, tab: 'admin', canManage: true }).tab).toBe('admin');
  });

  it('los nombres anteriores llegan al mismo contenido', () => {
    expect(resolveServiceTab({ ...base, tab: 'code' }).tab).toBe('architecture');
    expect(resolveServiceTab({ ...base, tab: 'notes' })).toMatchObject({ tab: 'docs', section: 'notes' });
    expect(resolveServiceTab({ ...base, tab: 'guides' })).toMatchObject({ tab: 'docs', section: 'guides' });
    expect(resolveServiceTab({ ...base, showGuides: true, tab: 'endpoints' })).toMatchObject({ tab: 'docs', section: 'guides' });
  });

  it('lee la sección de Documentación, con «guías» por omisión', () => {
    expect(resolveServiceTab({ ...base, tab: 'docs', section: 'notes' }).section).toBe('notes');
    expect(resolveServiceTab({ ...base, tab: 'docs', section: 'otra' }).section).toBe('guides');
  });
});

describe('tabParam', () => {
  it('omite la pestaña por omisión de cada tipo de servicio', () => {
    expect(tabParam('summary', false)).toBeUndefined();
    expect(tabParam('endpoints', false)).toBe('endpoints');
    expect(tabParam('calls', true)).toBeUndefined();
    expect(tabParam('summary', true)).toBe('summary');
  });
});

describe('serviceTabSearch', () => {
  it('lleva solo la pestaña y su subvista, sin filtros de la anterior', () => {
    expect(serviceTabSearch('endpoints', false)).toBe('tab=endpoints');
    expect(serviceTabSearch('docs', false, 'notes')).toBe('tab=docs&section=notes');
    expect(serviceTabSearch('summary', false)).toBeUndefined();
    expect(serviceTabSearch('calls', true)).toBeUndefined();
  });
});

describe('methodShares', () => {
  it('reparte en porcentajes en el orden de los verbos', () => {
    const shares = methodShares({ DELETE: 1, GET: 3 });
    expect(shares.map((share) => share.method)).toEqual(['GET', 'DELETE']);
    expect(shares[0].percent).toBe(75);
    expect(shares[1].percent).toBe(25);
  });

  it('sin endpoints no hay barra', () => {
    expect(methodShares({})).toEqual([]);
  });
});
