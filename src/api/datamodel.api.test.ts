import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './client';
import {
  assignModelModule,
  fetchDataMarkdown,
  fetchMapDocument,
  fetchModelDetail,
  fetchModuleDocument,
  fetchServiceDocument,
} from './datamodel.api';

const fetchMock = vi.fn();

function replyJson(data: unknown): void {
  fetchMock.mockResolvedValueOnce({
    ok: true, status: 200, statusText: 'OK',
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

describe('datamodel.api', () => {
  it('lee el documento de servicio y el mapa con la vista y el entorno', async () => {
    replyJson({ modules: [] });
    await fetchServiceDocument('helpdesk', { environment: 'prod' });
    expect(lastCall().url.pathname).toBe('/services/apis/services/helpdesk/data-model/');
    expect(lastCall().url.searchParams.get('vista')).toBe('servicio');
    expect(lastCall().url.searchParams.get('environment')).toBe('prod');

    replyJson({ edges: [] });
    await fetchMapDocument('helpdesk', {});
    expect(lastCall().url.searchParams.get('vista')).toBe('mapa');
    expect(lastCall().url.searchParams.has('environment')).toBe(false);
  });

  it('escapa la clave del módulo y el label del modelo', async () => {
    replyJson({ models: [] });
    await fetchModuleDocument('helpdesk', 'a b', {});
    expect(lastCall().url.pathname).toBe('/services/apis/services/helpdesk/modules/a%20b/data-model/');

    replyJson({ label: 'ventas.Pedido' });
    await fetchModelDetail('helpdesk', 'ventas.Pedido');
    expect(lastCall().url.pathname).toBe('/services/apis/services/helpdesk/models/ventas.Pedido/');
  });

  it('pide el markdown con formato=md y lo devuelve como texto, sin envoltura', async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, statusText: 'OK', text: () => Promise.resolve('# Datos\n') });
    await expect(fetchDataMarkdown('helpdesk', 'mapa', undefined, { environment: 'dev' })).resolves.toBe('# Datos\n');
    const { url } = lastCall();
    expect(url.pathname).toBe('/services/apis/services/helpdesk/data-model/');
    expect(url.searchParams.get('formato')).toBe('md');
    expect(url.searchParams.get('vista')).toBe('mapa');

    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, statusText: 'OK', text: () => Promise.resolve('# m') });
    await fetchDataMarkdown('helpdesk', 'servicio', 'ventas', {});
    expect(lastCall().url.pathname).toBe('/services/apis/services/helpdesk/modules/ventas/data-model/');
    expect(lastCall().url.searchParams.get('formato')).toBe('md');
  });

  it('un error al pedir el markdown llega como ApiError con su estado', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false, status: 404, statusText: 'Not Found',
      json: () => Promise.resolve({ status: 'error', error: 'No existe el servicio "x".', code: 'NotFound' }),
    });
    const failure = await fetchDataMarkdown('x', 'servicio', undefined, {}).catch((cause: unknown) => cause);
    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).status).toBe(404);
    expect((failure as ApiError).i18nKey).toBe('ERRORS.NOT_FOUND');
  });

  it('asigna el módulo por PATCH con la clave, y lo quita con null', async () => {
    replyJson({ label: 'ventas.Pedido', module: { key: 'ventas', name: 'Ventas' } });
    await assignModelModule('helpdesk', 'ventas.Pedido', 'ventas');
    let call = lastCall();
    expect(call.url.pathname).toBe('/services/apis/services/helpdesk/models/ventas.Pedido/module/');
    expect(call.init.method).toBe('PATCH');
    expect(JSON.parse(String(call.init.body))).toEqual({ module: 'ventas' });

    replyJson({ label: 'ventas.Pedido', module: null });
    await assignModelModule('helpdesk', 'ventas.Pedido', null);
    call = lastCall();
    expect(JSON.parse(String(call.init.body))).toEqual({ module: null });
  });
});
