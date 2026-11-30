import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addTemplateVersion,
  confirmGuide,
  fetchGuides,
  fetchTemplates,
  guidePdfUrl,
  publishGuide,
  saveFrontend,
} from './guides.api';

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

describe('guides.api', () => {
  it('fetchGuides desenvuelve {guides} y manda solo los filtros con valor', async () => {
    reply({ guides: [{ id: 1 }] });
    const rows = await fetchGuides({ service: 'crm', status: 'published', q: '' });
    expect(rows).toEqual([{ id: 1 }]);
    const { url } = lastCall();
    expect(url.pathname).toBe('/services/apis/guides/');
    expect(url.searchParams.get('service')).toBe('crm');
    expect(url.searchParams.get('status')).toBe('published');
    expect(url.searchParams.has('q')).toBe(false);
  });

  it('fetchTemplates desenvuelve {templates}', async () => {
    reply({ templates: [{ slug: 'manual' }] });
    expect(await fetchTemplates('crm')).toEqual([{ slug: 'manual' }]);
    expect(lastCall().url.searchParams.get('service')).toBe('crm');
  });

  it('publishGuide manda las casillas y el comentario por POST', async () => {
    reply({ id: 4 });
    await publishGuide(4, { datos_ficticios: true }, 'listo');
    const { url, init } = lastCall();
    expect(url.pathname).toBe('/services/apis/guides/4/publish/');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      checklist: { datos_ficticios: true },
      comment: 'listo',
    });
  });

  it('confirmGuide omite `reviewed` cuando no se da', async () => {
    reply({ id: 4 });
    await confirmGuide(4, 'revisé el cambio y no altera los pasos');
    expect(JSON.parse(lastCall().init.body as string)).toEqual({
      reason: 'revisé el cambio y no altera los pasos',
    });
  });

  it('addTemplateVersion lleva el servicio en la query solo si es de servicio', async () => {
    reply({ slug: 'manual' });
    await addTemplateVersion('manual', { definition: {} }, 'crm');
    expect(lastCall().url.search).toBe('?service=crm');
    reply({ slug: 'manual' });
    await addTemplateVersion('manual', { definition: {} });
    expect(lastCall().url.search).toBe('');
  });

  it('saveFrontend usa PUT', async () => {
    reply({ service: 'crm' });
    await saveFrontend('crm', { framework: 'react', backends: ['api'] });
    const { url, init } = lastCall();
    expect(init.method).toBe('PUT');
    expect(url.pathname).toBe('/services/apis/services/crm/frontend/');
  });

  it('guidePdfUrl apunta al export con format=pdf', () => {
    const url = new URL(guidePdfUrl(9));
    expect(url.pathname).toBe('/services/apis/guides/9/export/');
    expect(url.searchParams.get('format')).toBe('pdf');
  });
});
