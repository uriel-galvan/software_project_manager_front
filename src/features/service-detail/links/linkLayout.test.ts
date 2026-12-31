import { describe, expect, it } from 'vitest';
import type { GraphLink } from '@/types/api';
import { buildGeneralGraph, buildLinkGraph } from './linkLayout';

const link = (patch: Partial<GraphLink>): GraphLink => ({
  source_service: 'a', source_operation: 'GET /x', source_endpoint: null,
  target_service: 'b', target_method: 'GET', target_path: '/y', target_endpoint: null,
  calls: 3, errors: 0, stale: false, ...patch,
});

describe('buildLinkGraph', () => {
  it('une los nodos repetidos y conserva una arista por enlace', () => {
    const graph = buildLinkGraph([
      link({ source_endpoint: { id: 1, method: 'GET', path: '/x' }, target_endpoint: { id: 9, method: 'GET', path: '/y' } }),
      link({ source_endpoint: { id: 2, method: 'POST', path: '/z' }, target_endpoint: { id: 9, method: 'GET', path: '/y' } }),
    ]);
    expect(graph.sources).toHaveLength(2);
    expect(graph.targets).toHaveLength(1);
    expect(graph.edges).toHaveLength(2);
  });

  it('una tarea sin endpoint queda como texto y sin método', () => {
    const graph = buildLinkGraph([link({ source_operation: 'task:apis.sla.sync' })]);
    expect(graph.sources[0]).toMatchObject({ method: '', label: 'task:apis.sla.sync', endpointId: null });
  });

  it('lee método y ruta de la operación cruda', () => {
    expect(buildLinkGraph([link({})]).sources[0]).toMatchObject({ method: 'GET', label: '/x' });
  });
});

describe('buildGeneralGraph', () => {
  const endpoint = (id: number, method: string, path: string): { id: number; method: string; path: string } => ({ id, method, path });
  it('joins the incoming and outgoing links through the same endpoint of the service', () => {
    const links = [
      { source_service: 'a', source_operation: 'GET /x', source_endpoint: endpoint(1, 'GET', '/x'), target_service: 'me', target_method: 'GET', target_path: '/m', target_endpoint: endpoint(10, 'GET', '/m'), calls: 5, errors: 0, stale: false },
      { source_service: 'me', source_operation: 'GET /m', source_endpoint: endpoint(10, 'GET', '/m'), target_service: 'b', target_method: 'GET', target_path: '/y', target_endpoint: null, calls: 3, errors: 1, stale: false },
    ] as unknown as GraphLink[];
    const graph = buildGeneralGraph(links, 'me');
    expect(graph.columns.map((ends) => ends.length)).toEqual([1, 1, 1]);
    expect(graph.edges).toHaveLength(2);
    expect(graph.edges[0]?.target).toBe(graph.edges[1]?.source);
  });
});
