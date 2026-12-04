import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchFindings, updateFindingStatus } from './findings.api';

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

describe('findings.api', () => {
  it('fetchFindings manda solo los filtros con valor y devuelve la página tal cual', async () => {
    const page = { findings: [], counts: { open: 0, addressed: 0, dismissed: 0 }, next_offset: null, kinds: ['bug'] };
    reply(page);
    await expect(
      fetchFindings({ service: 'billing', status: 'open', origin: undefined, kind: '', q: 'pago', limit: 50, offset: 100 }),
    ).resolves.toEqual(page);
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/findings/');
    expect(init.method).toBe('GET');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      service: 'billing', status: 'open', q: 'pago', limit: '50', offset: '100',
    });
  });

  it('updateFindingStatus cambia el estado por PATCH con {status}', async () => {
    reply({ id: 7, status: 'dismissed' });
    await expect(updateFindingStatus(7, 'dismissed')).resolves.toEqual({ id: 7, status: 'dismissed' });
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/findings/7/');
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(String(init.body))).toEqual({ status: 'dismissed' });
  });
});
