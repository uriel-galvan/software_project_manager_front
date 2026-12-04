import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGuides } from './guides.api';
import { createSystem, deleteSystem, fetchSystems, updateSystem } from './systems.api';

const fetchMock = vi.fn();

function reply(data: unknown): void {
  fetchMock.mockResolvedValueOnce({
    ok: true,
    status: 200,
    statusText: 'OK',
    json: () => Promise.resolve({ status: 'success', data }),
  });
}

function lastCall(): { url: URL; init: RequestInit } {
  const [url, init] = fetchMock.mock.calls.at(-1) as [string, RequestInit];
  return { url: new URL(url), init };
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('document', { cookie: '' });
  vi.stubGlobal('window', { location: { origin: 'http://hub.test' } });
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
});

describe('systems.api', () => {
  it('fetchSystems desenvuelve {systems}', async () => {
    reply({ systems: [{ slug: 'facturacion' }] });
    await expect(fetchSystems()).resolves.toEqual([{ slug: 'facturacion' }]);
    expect(lastCall().url.pathname).toBe('/services/apis/systems/');
  });

  it('createSystem manda slug, nombre y miembros por POST', async () => {
    reply({ slug: 'facturacion' });
    await createSystem({ slug: 'facturacion', name: 'Facturación', members: [{ service: 'billing', role: 'backend' }] });
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/systems/');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({
      slug: 'facturacion', name: 'Facturación', members: [{ service: 'billing', role: 'backend' }],
    });
  });

  it('updateSystem usa PATCH sobre el slug escapado', async () => {
    reply({ slug: 'a b' });
    await updateSystem('a b', { name: 'Nuevo' });
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/systems/a%20b/');
    expect(init.method).toBe('PATCH');
  });

  it('deleteSystem usa DELETE y no espera cuerpo', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 204, statusText: 'No Content', json: () => Promise.reject(new Error('sin cuerpo')) });
    await expect(deleteSystem('facturacion')).resolves.toBeUndefined();
    expect(lastCall().init.method).toBe('DELETE');
  });

  it('las guías se piden por sistema o con los vinculados del servicio', async () => {
    reply({ guides: [] });
    await fetchGuides({ system: 'facturacion' });
    expect(lastCall().url.searchParams.get('system')).toBe('facturacion');
    reply({ guides: [] });
    await fetchGuides({ service: 'billing', include_linked: true });
    expect(lastCall().url.searchParams.get('include_linked')).toBe('true');
  });
});
