import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchContinuity, fetchErrors, fetchTrace, fetchTraceBreaks } from './diagnostics.api';

const fetchMock = vi.fn();

function replyJson(data: unknown): void {
  fetchMock.mockResolvedValueOnce({
    ok: true, status: 200, statusText: 'OK',
    json: () => Promise.resolve({ status: 'success', data }),
  });
}

function lastUrl(): URL {
  return new URL((fetchMock.mock.calls.at(-1) as [string])[0]);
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

describe('diagnostics.api', () => {
  it('pide los errores con ventana, dirección, entorno y endpoint', async () => {
    replyJson({ items: [] });
    await fetchErrors('billing', { days: 30, direction: 'saliente', environment: 'prod', endpoint: 7 });
    expect(lastUrl().pathname).toBe('/services/apis/services/billing/errors/');
    expect(Object.fromEntries(lastUrl().searchParams)).toEqual({
      days: '30', direction: 'saliente', environment: 'prod', endpoint: '7',
    });
  });

  it('sin entorno ni endpoint no los manda', async () => {
    replyJson({ items: [] });
    await fetchErrors('billing', { days: 7 });
    expect([...lastUrl().searchParams.keys()]).toEqual(['days']);
  });

  it('continuidad usa su ruta y las trazas se acotan a 7 días', async () => {
    replyJson({ items: [] });
    await fetchContinuity('billing', { days: 14 });
    expect(lastUrl().pathname).toBe('/services/apis/services/billing/continuity/');
    expect(lastUrl().searchParams.get('days')).toBe('14');

    replyJson({ items: [] });
    await fetchTraceBreaks('billing', { days: 30 });
    expect(lastUrl().pathname).toBe('/services/apis/services/billing/traces/');
    expect(lastUrl().searchParams.get('days')).toBe('7');
  });

  it('abre una traza por su id', async () => {
    replyJson({ trace_id: 'a'.repeat(32), spans: [] });
    await fetchTrace('a'.repeat(32));
    expect(lastUrl().pathname).toBe(`/services/apis/traces/${'a'.repeat(32)}/`);
  });
});
