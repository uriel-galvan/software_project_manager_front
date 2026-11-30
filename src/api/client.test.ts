import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiErrorFrom, apiSend, errorDetailsOf, errorKeyFor } from './client';
import type { AscendEnvelope } from '@/types/api';

function errorBody(extra: Record<string, unknown>): AscendEnvelope<unknown> {
  return { status: 'error', error: 'rechazado', ...extra } as AscendEnvelope<unknown>;
}

describe('errorDetailsOf', () => {
  it('lee una lista de textos (casillas que faltan)', () => {
    const details = errorDetailsOf(errorBody({ errors: ['falta marcar A', 'falta marcar B'] }));
    expect(details).toEqual([
      { path: '', message: 'falta marcar A' },
      { path: '', message: 'falta marcar B' },
    ]);
  });

  it('lee {ruta, mensaje} (validación de plantillas y revisiones)', () => {
    const details = errorDetailsOf(
      errorBody({ errors: [{ ruta: 'secciones[0].id', mensaje: 'obligatorio' }] }),
    );
    expect(details).toEqual([{ path: 'secciones[0].id', message: 'obligatorio' }]);
  });

  it('descarta lo que no reconoce y tolera la ausencia de errors', () => {
    expect(errorDetailsOf(errorBody({ errors: [42, null, { otro: 1 }] }))).toEqual([]);
    expect(errorDetailsOf(errorBody({}))).toEqual([]);
    expect(errorDetailsOf(null)).toEqual([]);
    expect(errorDetailsOf({ status: 'success', data: 1 })).toEqual([]);
  });
});

describe('errorKeyFor', () => {
  it('distingue rechazo de datos, conflicto y tamaño', () => {
    expect(errorKeyFor(400)).toBe('ERRORS.INVALID');
    expect(errorKeyFor(409)).toBe('ERRORS.CONFLICT');
    expect(errorKeyFor(413)).toBe('ERRORS.TOO_LARGE');
    expect(errorKeyFor(0)).toBe('ERRORS.NETWORK');
    expect(errorKeyFor(404)).toBe('ERRORS.NOT_FOUND');
    expect(errorKeyFor(503)).toBe('ERRORS.SERVER');
  });
});

describe('apiErrorFrom', () => {
  it('conserva texto, estado, código y motivos', () => {
    const error = apiErrorFrom(errorBody({ code: 'Conflict', errors: ['x'] }), {
      status: 409,
      statusText: 'Conflict',
    });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('rechazado');
    expect(error.status).toBe(409);
    expect(error.code).toBe('Conflict');
    expect(error.details).toHaveLength(1);
  });

  it('sin cuerpo usa el texto HTTP y no inventa motivos', () => {
    const error = apiErrorFrom(null, { status: 502, statusText: 'Bad Gateway' });
    expect(error.message).toBe('Bad Gateway');
    expect(error.details).toEqual([]);
    expect(error.code).toBe('');
  });
});

describe('apiSend', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('document', { cookie: 'otra=1; hub_csrftoken=abc123' });
    vi.stubGlobal('window', { location: { origin: 'http://hub.test' } });
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.unstubAllGlobals();
  });

  function reply(status: number, body: unknown): void {
    fetchMock.mockResolvedValueOnce({
      ok: status >= 200 && status < 300,
      status,
      statusText: 'x',
      json: () => Promise.resolve(body),
    });
  }

  it('manda PUT con JSON y el CSRF', async () => {
    reply(200, { status: 'success', data: { ok: true } });
    const data = await apiSend<{ ok: boolean }>('PUT', '/services/crm/frontend/', {
      framework: 'react',
    });
    expect(data).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('http://hub.test/services/apis/services/crm/frontend/');
    expect(init.method).toBe('PUT');
    expect(init.credentials).toBe('include');
    expect(init.body).toBe('{"framework":"react"}');
    const headers = init.headers as Record<string, string>;
    expect(headers['X-CSRFToken']).toBe('abc123');
    expect(headers['Content-Type']).toBe('application/json');
  });

  it('manda DELETE sin cuerpo y acepta 204', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 204,
      statusText: 'No Content',
      json: () => Promise.reject(new Error('sin cuerpo')),
    });
    await expect(apiSend<void>('DELETE', '/algo/1/')).resolves.toBeUndefined();
    const init = (fetchMock.mock.calls[0] as [string, RequestInit])[1];
    expect(init.method).toBe('DELETE');
    expect(init.body).toBeUndefined();
  });

  it('un 409 con errors llega como ApiError con details', async () => {
    reply(409, { status: 'error', error: 'sin borrador', code: 'Conflict', errors: ['a', 'b'] });
    const failure = await apiSend('POST', '/guides/1/publish/', {}).catch((e: unknown) => e);
    expect(failure).toBeInstanceOf(ApiError);
    const error = failure as ApiError;
    expect(error.status).toBe(409);
    expect(error.i18nKey).toBe('ERRORS.CONFLICT');
    expect(error.details.map((d) => d.message)).toEqual(['a', 'b']);
  });

  it('no fija Content-Type con FormData (lo pone el navegador)', async () => {
    reply(201, { status: 'success', data: { id: 1 } });
    await apiSend('POST', '/guides/1/assets/', new FormData());
    const init = (fetchMock.mock.calls[0] as [string, RequestInit])[1];
    expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
  });

  it('un fallo de red es ApiError con estado 0', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('failed'));
    const failure = await apiSend('POST', '/x/').catch((e: unknown) => e);
    expect((failure as ApiError).status).toBe(0);
    expect((failure as ApiError).i18nKey).toBe('ERRORS.NETWORK');
  });
});
