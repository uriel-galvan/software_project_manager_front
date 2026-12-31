import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CACHE_TTL_MS, isFresh, useDataCache } from './dataCacheStore';

describe('dataCacheStore', () => {
  beforeEach(() => useDataCache.getState().clear());

  it('guarda lo leído por clave', async () => {
    await useDataCache.getState().fetchInto('dev/a/doc', async () => ({ n: 1 }));
    expect(useDataCache.getState().entries['dev/a/doc'].data).toEqual({ n: 1 });
  });

  it('dos lecturas simultáneas de la misma clave comparten una sola petición', async () => {
    const loader = vi.fn(async () => 'x');
    const [one, two] = await Promise.all([
      useDataCache.getState().fetchInto('dev/a/doc', loader),
      useDataCache.getState().fetchInto('dev/a/doc', loader),
    ]);
    expect(loader).toHaveBeenCalledTimes(1);
    expect([one, two]).toEqual(['x', 'x']);
  });

  it('un error no se guarda y permite reintentar', async () => {
    await expect(useDataCache.getState().fetchInto('dev/a/doc', async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    expect(useDataCache.getState().entries['dev/a/doc']).toBeUndefined();
    await useDataCache.getState().fetchInto('dev/a/doc', async () => 'ok');
    expect(useDataCache.getState().entries['dev/a/doc'].data).toBe('ok');
  });

  it('invalidar por prefijo vence solo lo del servicio y conserva el dato', async () => {
    const { fetchInto, invalidate } = useDataCache.getState();
    await fetchInto('dev/a/doc', async () => 1);
    await fetchInto('dev/b/doc', async () => 2);
    invalidate('dev/a/');
    const { entries } = useDataCache.getState();
    expect(entries['dev/a/doc'].data).toBe(1);
    expect(isFresh(entries['dev/a/doc'])).toBe(false);
    expect(isFresh(entries['dev/b/doc'])).toBe(true);
  });

  it('el dato deja de ser fresco al pasar el TTL', () => {
    expect(isFresh({ at: 1000 }, 1000 + CACHE_TTL_MS - 1)).toBe(true);
    expect(isFresh({ at: 1000 }, 1000 + CACHE_TTL_MS)).toBe(false);
    expect(isFresh(undefined)).toBe(false);
  });
});
