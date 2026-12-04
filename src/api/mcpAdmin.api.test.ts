import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchMcpActivity, fetchMcpClients, fetchMcpWho, revokeMcpClient } from './mcpAdmin.api';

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

describe('mcpAdmin.api', () => {
  it('fetchMcpClients desenvuelve {clients} y manda active', async () => {
    reply({ clients: [{ id: 1 }] });
    await expect(fetchMcpClients(true)).resolves.toEqual([{ id: 1 }]);
    expect(lastCall().url.pathname).toBe('/services/apis/access/mcp-clients/');
    expect(lastCall().url.searchParams.get('active')).toBe('true');
    reply({ clients: [] });
    await fetchMcpClients(false);
    expect(lastCall().url.searchParams.get('active')).toBe('false');
  });

  it('revokeMcpClient usa POST sobre el id y devuelve revocados y cliente', async () => {
    reply({ revoked: 2, client: { id: 5, active_tokens: 0 } });
    await expect(revokeMcpClient(5)).resolves.toEqual({ revoked: 2, client: { id: 5, active_tokens: 0 } });
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/access/mcp-clients/5/revoke/');
    expect(init.method).toBe('POST');
  });

  it('fetchMcpActivity manda los filtros con valor y la paginación', async () => {
    const page = { activity: [], next_offset: 50 };
    reply(page);
    await expect(
      fetchMcpActivity({ person: 'ana@x.mx', outcome: 'denied', access: 'write', unlisted: true, days: 30, limit: 50, offset: 0, tool: undefined, service: '' }),
    ).resolves.toEqual(page);
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/access/mcp-activity/');
    expect(init.method).toBe('GET');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      person: 'ana@x.mx', outcome: 'denied', access: 'write', unlisted: 'true', days: '30', limit: '50', offset: '0',
    });
  });

  it('fetchMcpWho desenvuelve {who} y manda ventana y unlisted', async () => {
    reply({ who: [{ actor: 'ana@x.mx' }] });
    await expect(fetchMcpWho(7, false)).resolves.toEqual([{ actor: 'ana@x.mx' }]);
    const { url } = lastCall();
    expect(url.pathname).toBe('/services/apis/access/mcp-activity/people/');
    expect(url.searchParams.get('days')).toBe('7');
    expect(url.searchParams.get('unlisted')).toBe('false');
  });
});
