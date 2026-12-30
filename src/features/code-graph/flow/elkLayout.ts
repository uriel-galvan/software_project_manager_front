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

type ElkEngine = InstanceType<typeof import('elkjs/lib/elk.bundled.js').default>;

let engine: Promise<ElkEngine> | null = null;

async function loadEngine(): Promise<ElkEngine> {
  engine ??= import('elkjs/lib/elk.bundled.js').then((module) => new module.default());
  return engine;
}

export async function layoutWithElk(input: LayoutInput): Promise<LayoutResult> {
  const elk = await loadEngine();
  const graph: ElkNode = {
    id: 'root',
    layoutOptions: ELK_OPTIONS,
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
  return { positions, routes, width: done.width ?? 0, height: done.height ?? 0 };
}
