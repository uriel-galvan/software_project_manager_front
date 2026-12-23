/** Dependencias entre los módulos del código de un servicio (`apis/knowledge/code_graph_views.py` del hub). */
import { apiGet } from './client';
import type { CodeGraph, CodeGraphWire } from '@/types/codegraph';
import { fromWire } from '@/utils/codeGraph';

export async function fetchCodeGraph(slug: string, signal?: AbortSignal): Promise<CodeGraph> {
  const wire = await apiGet<CodeGraphWire>(`/services/${encodeURIComponent(slug)}/code-graph/`, undefined, signal);
  return fromWire(wire);
}
