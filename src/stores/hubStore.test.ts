import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/api/client';
import { DEFAULT_WINDOW_DAYS, useHubStore } from './hubStore';
import { buildHubView } from './hubView';
import * as registry from '@/api/registry.api';
import * as docs from '@/api/docs.api';

vi.mock('@/api/registry.api');
vi.mock('@/api/docs.api');

const graph = { nodes: [{ service: 'a' }], edges: [] } as never;
const health = { services: [] } as never;
const unresolved = { hosts: [] } as never;
const services = [{ reg_slug: 'a', reg_name: 'A', endpoint_count: 1 }] as never;

function mockHub(tag: string): void {
  vi.mocked(registry.fetchServices).mockResolvedValue(services);
  vi.mocked(registry.fetchGraph).mockImplementation(async (env) => ({ ...(graph as object), tag: `${tag}-${env}` }) as never);
  vi.mocked(registry.fetchHealth).mockResolvedValue(health);
  vi.mocked(registry.fetchUnresolved).mockResolvedValue(unresolved);
}

describe('hubStore', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useHubStore.setState({
      environment: 'dev', windowDays: DEFAULT_WINDOW_DAYS, me: null,
      bundle: null, isLoading: true, error: null,
    });
  });

  it('carga el paquete del entorno y deja de cargar', async () => {
    mockHub('x');
    await useHubStore.getState().load('dev');
    const state = useHubStore.getState();
    expect(state.isLoading).toBe(false);
    expect(state.bundle?.services).toHaveLength(1);
    expect(registry.fetchGraph).toHaveBeenCalledWith('dev', DEFAULT_WINDOW_DAYS, 0, expect.any(AbortSignal));
  });

  it('una respuesta vieja no pisa la del entorno nuevo', async () => {
    mockHub('x');
    let release: (value: never) => void = () => undefined;
    vi.mocked(registry.fetchServices).mockImplementationOnce(
      () => new Promise((resolve) => { release = resolve as never; }),
    );
    const first = useHubStore.getState().load('dev');
    await useHubStore.getState().load('staging');
    release([{ reg_slug: 'viejo', endpoint_count: 0 }] as never);
    await first;
    const state = useHubStore.getState();
    expect(state.environment).toBe('staging');
    expect(state.bundle?.services[0].reg_slug).toBe('a');
  });

  it('guarda el error y vacía el paquete', async () => {
    vi.mocked(registry.fetchServices).mockRejectedValue(new ApiError('boom', 500, 'ERRORS.UNKNOWN'));
    vi.mocked(registry.fetchGraph).mockResolvedValue(graph);
    vi.mocked(registry.fetchHealth).mockResolvedValue(health);
    vi.mocked(registry.fetchUnresolved).mockResolvedValue(unresolved);
    await useHubStore.getState().load('dev');
    const state = useHubStore.getState();
    expect(state.bundle).toBeNull();
    expect(state.error?.status).toBe(500);
    expect(state.isLoading).toBe(false);
  });

  it('reload vuelve a pedir el entorno actual y la sesión', async () => {
    mockHub('x');
    vi.mocked(docs.fetchMe).mockResolvedValue({ username: 'u' } as never);
    await useHubStore.getState().load('staging');
    useHubStore.getState().reload();
    await vi.waitFor(() => expect(useHubStore.getState().me).not.toBeNull());
    expect(registry.fetchServices).toHaveBeenCalledTimes(2);
    expect(vi.mocked(registry.fetchHealth).mock.calls[1][0]).toBe('staging');
  });

  it('la vista deriva solo los servicios presentes en el entorno', () => {
    const view = buildHubView({
      environment: 'dev', me: null, windowDays: 7, isLoading: false, error: null,
      bundle: { services, graph, health, unresolved },
    });
    expect(view.rows.map((row) => row.slug)).toEqual(['a']);
    expect(view.isEnvironmentEmpty).toBe(false);
  });
});
