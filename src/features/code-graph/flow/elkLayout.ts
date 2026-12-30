/**
 * Distribución por capas con ELK (`elkjs`, EPL-2.0): maneja ciclos y enruta las flechas largas por los huecos entre
 * módulos, sin cruzarlas por encima de ninguno. Se carga con `import()` aparte: quien no abre el mapa no la descarga.
 */
import type { ElkExtendedEdge, ElkNode } from 'elkjs/lib/elk-api';
import type { LayoutInput, LayoutResult, Point } from './layoutTypes';

export const ELK_OPTIONS: Record<string, string> = {
  'elk.algorithm': 'layered',
  'elk.direction': 'RIGHT',
  'elk.edgeRouting': 'POLYLINE',
  'elk.layered.spacing.nodeNodeBetweenLayers': '96',
  'elk.spacing.nodeNode': '20',
  'elk.layered.spacing.edgeNodeBetweenLayers': '24',
  'elk.spacing.edgeNode': '18',
  'elk.spacing.edgeEdge': '10',
  'elk.layered.crossingMinimization.strategy': 'LAYER_SWEEP',
  'elk.layered.nodePlacement.strategy': 'NETWORK_SIMPLEX',
  'elk.layered.considerModelOrder.strategy': 'NODES_AND_EDGES',
  'elk.separateConnectedComponents': 'true',
  'elk.spacing.componentComponent': '40',
  'elk.padding': '[top=16,left=16,bottom=16,right=16]',
};

/**
 * Con muchas flechas, `NETWORK_SIMPLEX` se dispara (más de un minuto con ~100 módulos y ~400 flechas, medido con ELK en Node);
 * `BRANDES_KOEPF` con menos barridos de cruces da una distribución parecida en ~2 s. Los grafos chicos conservan la colocación fina.
 */
const LARGE_EDGES = 120;
const LARGE_OPTIONS: Record<string, string> = {
  'elk.layered.nodePlacement.strategy': 'BRANDES_KOEPF',
  'elk.layered.cycleBreaking.strategy': 'GREEDY',
  'elk.layered.crossingMinimization.thoroughness': '3',
  'elk.layered.considerModelOrder.strategy': 'NONE',
};

export function optionsFor(input: LayoutInput): Record<string, string> {
  return input.edges.length > LARGE_EDGES ? { ...ELK_OPTIONS, ...LARGE_OPTIONS } : ELK_OPTIONS;
}

interface ElkEngine {
  layout: (graph: ElkNode) => Promise<ElkNode>;
}

let engine: Promise<ElkEngine> | null = null;

/** ELK corre en un Web Worker: una distribución larga no congela la pantalla. Sin Worker (pruebas) cae al motor en el hilo principal. */
async function loadEngine(): Promise<ElkEngine> {
  engine ??= (typeof Worker === 'undefined'
    ? import('elkjs/lib/elk.bundled.js').then((module) => new module.default())
    : Promise.all([import('elkjs/lib/elk-api.js'), import('elkjs/lib/elk-worker.min.js?worker')]).then(
      ([api, worker]) => new api.default({ workerFactory: () => new worker.default() })));
  return engine;
}

/** Distribuciones ya calculadas, por estructura: volver a abrir el mismo diagrama es instantáneo. */
const cache = new Map<string, LayoutResult>();
const CACHE_LIMIT = 12;

const structureKey = (input: LayoutInput): string => [
  input.nodes.map((node) => `${node.id}:${node.width}:${node.height}`).join(','),
  input.edges.map((edge) => `${edge.id}:${edge.source}>${edge.target}`).join(','),
].join('|');

export async function layoutWithElk(input: LayoutInput): Promise<LayoutResult> {
  const key = structureKey(input);
  const cached = cache.get(key);
  if (cached) return cached;
  const elk = await loadEngine();
  const graph: ElkNode = {
    id: 'root',
    layoutOptions: optionsFor(input),
    children: input.nodes.map((node) => ({ id: node.id, width: node.width, height: node.height })),
    edges: input.edges.map((edge): ElkExtendedEdge => ({
      id: edge.id, sources: [edge.source], targets: [edge.target],
    })),
  };
  const done = (await elk.layout(graph)) as ElkNode;
  const positions: Record<string, Point> = {};
  for (const child of done.children ?? []) positions[child.id] = { x: child.x ?? 0, y: child.y ?? 0 };
  const routes: Record<string, Point[]> = {};
  for (const edge of (done.edges ?? []) as ElkExtendedEdge[]) {
    const section = edge.sections?.[0];
    if (section) routes[edge.id] = [section.startPoint, ...(section.bendPoints ?? []), section.endPoint];
  }
  const result = { positions, routes, width: done.width ?? 0, height: done.height ?? 0 };
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value as string);
  cache.set(key, result);
  return result;
}
