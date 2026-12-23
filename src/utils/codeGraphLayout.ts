/**
 * Disposición por columnas del diagrama de dependencias, sin librerías (un Sugiyama reducido):
 * 1. cada ciclo se condensa en un bloque y los bloques se reparten en columnas según la cadena más larga de
 *    dependencias que cuelga de ellos: a la derecha, los que no dependen de nadie;
 * 2. una flecha que salta columnas recibe un carril (bloque «de paso») en cada columna intermedia, para que no
 *    cruce por encima de ningún módulo;
 * 3. cada columna se reordena por baricentro respecto a las vecinas para cruzar menos flechas.
 * Toda flecha apunta a la derecha, salvo las de dentro de un ciclo, que son arcos entre miembros de un recuadro.
 */
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { cycleIndex, edgeWeight, isCycleEdge, isDeferredOnly } from './codeGraph';
import { arcPath, routePath } from './codeGraphRoutes';

export const NODE_HEIGHT = 24;
const CHAR_WIDTH = 7;
const NODE_PADDING = 20;
const MIN_NODE_WIDTH = 72;
const ROW_GAP = 10;
/** Alto de un carril de paso: las flechas que cruzan una columna van a esta distancia unas de otras. */
const LANE_HEIGHT = 2;
const COLUMN_GAP = 84;
const GROUP_PADDING = 8;
/** Espacio sobre el recuadro de un ciclo para su etiqueta. */
const GROUP_LABEL = 14;
const MARGIN = 16;
/** Los arcos de un ciclo salen del costado de la columna: margen para que no se corten. */
const ARC_ROOM = 48;
const SWEEPS = 8;

export type DiagramEdgeKind = 'edge' | 'cycle' | 'deferred';

export interface DiagramNode {
  name: string;
  label: string;
  x: number;
  y: number;
  width: number;
  column: number;
  /** Número del ciclo (desde 1) o `null`. */
  cycle: number | null;
}

export interface DiagramGroup {
  cycle: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DiagramEdge {
  source: string;
  target: string;
  /** Atributo `d` del `<path>` SVG. */
  path: string;
  kind: DiagramEdgeKind;
  /** Grosor del trazo: crece con imports + FK. */
  strokeWidth: number;
  edge: CodeEdge;
}

export interface DiagramLayout {
  width: number;
  height: number;
  nodes: DiagramNode[];
  groups: DiagramGroup[];
  edges: DiagramEdge[];
}

interface Block {
  /** Vacío en un carril de paso. */
  members: CodeUnit[];
  cycle: number | null;
  column: number;
  /** Altura del centro del bloque: lo que ordena las columnas. */
  center: number;
  height: number;
}

type Links = Map<Block, Set<Block>>;

export function nodeWidth(label: string): number {
  return Math.max(MIN_NODE_WIDTH, label.length * CHAR_WIDTH + NODE_PADDING);
}

export function strokeWidthFor(edge: CodeEdge): number {
  return Math.min(4, 1 + Math.log2(Math.max(1, edgeWeight(edge))));
}

function link(map: Links, from: Block, to: Block): void {
  map.set(from, (map.get(from) ?? new Set<Block>()).add(to));
}

function buildBlocks(units: readonly CodeUnit[], cycleOf: Map<string, number>): Block[] {
  const byCycle = new Map<number, CodeUnit[]>();
  const blocks: Block[] = [];
  for (const unit of [...units].sort((a, b) => a.name.localeCompare(b.name))) {
    const cycle = cycleOf.get(unit.name);
    if (cycle === undefined) {
      blocks.push({ members: [unit], cycle: null, column: 0, center: 0, height: NODE_HEIGHT });
      continue;
    }
    const members = byCycle.get(cycle) ?? [];
    if (members.length === 0) {
      byCycle.set(cycle, members);
      blocks.push({ members, cycle, column: 0, center: 0, height: 0 });
    }
    members.push(unit);
  }
  for (const block of blocks.filter((item) => item.cycle !== null)) {
    const count = block.members.length;
    block.height = GROUP_LABEL + 2 * GROUP_PADDING + count * NODE_HEIGHT + (count - 1) * ROW_GAP;
  }
  return blocks;
}

/** Rango = la cadena más larga de bloques de los que depende; 0 = no depende de nadie. */
function assignColumns(blocks: readonly Block[], targets: Links): number {
  const rank = new Map<Block, number>();
  const visiting = new Set<Block>();
  const rankOf = (block: Block): number => {
    const known = rank.get(block);
    if (known !== undefined) return known;
    if (visiting.has(block)) return 0;
    visiting.add(block);
    let value = 0;
    for (const target of targets.get(block) ?? []) value = Math.max(value, rankOf(target) + 1);
    visiting.delete(block);
    rank.set(block, value);
    return value;
  };
  const maxRank = Math.max(0, ...blocks.map(rankOf));
  for (const block of blocks) block.column = maxRank - (rank.get(block) ?? 0);
  return maxRank + 1;
}

function columnHeight(column: readonly Block[]): number {
  return column.reduce((sum, block) => sum + block.height, 0) + ROW_GAP * Math.max(0, column.length - 1);
}

function stack(column: Block[], totalHeight: number): void {
  let top = MARGIN + (totalHeight - columnHeight(column)) / 2;
  for (const block of column) {
    block.center = top + block.height / 2;
    top += block.height + ROW_GAP;
  }
}

/** Barridos de baricentro: cada bloque se acerca a la altura media de sus vecinos de las columnas contiguas. */
function orderColumns(columns: Block[][], neighbours: Links, totalHeight: number): void {
  columns.forEach((column) => stack(column, totalHeight));
  for (let sweep = 0; sweep < SWEEPS; sweep += 1) {
    const sequence = sweep % 2 === 0 ? columns : [...columns].reverse();
    for (const column of sequence) {
      const target = new Map<Block, number>();
      for (const block of column) {
        const others = [...(neighbours.get(block) ?? [])];
        const mean = others.reduce((sum, other) => sum + other.center, 0) / (others.length || 1);
        target.set(block, others.length ? mean : block.center);
      }
      column.sort((a, b) => (target.get(a) ?? 0) - (target.get(b) ?? 0));
      stack(column, totalHeight);
    }
  }
}

/** Reparte los extremos de las flechas a lo alto de cada módulo, en el orden de la altura hacia la que van. */
function spreadPorts(routes: readonly Route[]): void {
  const assign = (nodeOf: (route: Route) => DiagramNode, toward: (route: Route) => number, set: (route: Route, y: number) => void): void => {
    const byNode = new Map<DiagramNode, Route[]>();
    routes.forEach((route) => byNode.set(nodeOf(route), [...(byNode.get(nodeOf(route)) ?? []), route]));
    for (const [node, list] of byNode) {
      list.sort((a, b) => toward(a) - toward(b));
      list.forEach((route, position) => set(route, node.y + (NODE_HEIGHT * (position + 1)) / (list.length + 1)));
    }
  };
  const nodeCenter = (node: DiagramNode): number => node.y + NODE_HEIGHT / 2;
  assign((route) => route.source, (route) => route.lanes[0]?.center ?? nodeCenter(route.target), (route, y) => { route.sourceY = y; });
  assign((route) => route.target, (route) => route.lanes.at(-1)?.center ?? nodeCenter(route.source), (route, y) => { route.targetY = y; });
}

interface Route {
  edge: CodeEdge;
  source: DiagramNode;
  target: DiagramNode;
  lanes: Block[];
  sourceY: number;
  targetY: number;
}

export function layoutDiagram(
  units: readonly CodeUnit[],
  edges: readonly CodeEdge[],
  cycles: readonly string[][],
): DiagramLayout {
  const shown = new Set(units.map((unit) => unit.name));
  const visible = edges.filter((edge) => edge.source !== edge.target && shown.has(edge.source) && shown.has(edge.target));
  const cycleOf = cycleIndex(cycles);
  const blocks = buildBlocks(units, cycleOf);
  const blockOf = new Map<string, Block>();
  blocks.forEach((block) => block.members.forEach((member) => blockOf.set(member.name, block)));
  const ends = (edge: CodeEdge): [Block, Block] | null => {
    const source = blockOf.get(edge.source);
    const target = blockOf.get(edge.target);
    return source && target ? [source, target] : null;
  };

  const targets: Links = new Map();
  for (const edge of visible) {
    const pair = ends(edge);
    if (pair && pair[0] !== pair[1]) link(targets, pair[0], pair[1]);
  }
  const columns: Block[][] = Array.from({ length: assignColumns(blocks, targets) }, () => []);
  blocks.forEach((block) => columns[block.column]?.push(block));

  // Carriles de paso: la flecha va de bloque en bloque por cada columna intermedia.
  const neighbours: Links = new Map();
  const lanesOf = new Map<CodeEdge, Block[]>();
  for (const edge of visible) {
    const pair = ends(edge);
    if (!pair || pair[0] === pair[1]) continue;
    const [source, target] = pair;
    const lanes: Block[] = [];
    let previous = source;
    for (let column = source.column + 1; column < target.column; column += 1) {
      const lane: Block = { members: [], cycle: null, column, center: 0, height: LANE_HEIGHT };
      columns[column]?.push(lane);
      lanes.push(lane);
      link(neighbours, previous, lane);
      link(neighbours, lane, previous);
      previous = lane;
    }
    link(neighbours, previous, target);
    link(neighbours, target, previous);
    lanesOf.set(edge, lanes);
  }
  const totalHeight = Math.max(NODE_HEIGHT, ...columns.map(columnHeight));
  orderColumns(columns, neighbours, totalHeight);

  const nodes = new Map<string, DiagramNode>();
  const groups: DiagramGroup[] = [];
  const laneSpan = new Map<number, [number, number]>();
  let left = MARGIN + ARC_ROOM;
  columns.forEach((column, index) => {
    const widths = column.flatMap((block) => block.members.map((unit) => nodeWidth(unit.label)));
    const inner = Math.max(MIN_NODE_WIDTH, ...widths);
    laneSpan.set(index, [left + GROUP_PADDING, left + GROUP_PADDING + inner]);
    for (const block of column.filter((item) => item.members.length > 0)) {
      const top = block.center - block.height / 2;
      if (block.cycle !== null) {
        groups.push({ cycle: block.cycle, x: left, y: top + GROUP_LABEL, width: inner + 2 * GROUP_PADDING, height: block.height - GROUP_LABEL });
      }
      const first = block.cycle === null ? top : top + GROUP_LABEL + GROUP_PADDING;
      block.members.forEach((unit, position) => {
        nodes.set(unit.name, {
          name: unit.name, label: unit.label, x: left + GROUP_PADDING, y: first + position * (NODE_HEIGHT + ROW_GAP),
          width: inner, column: index, cycle: block.cycle,
        });
      });
    }
    left += inner + 2 * GROUP_PADDING + COLUMN_GAP;
  });

  const routes: Route[] = [];
  for (const edge of visible) {
    const source = nodes.get(edge.source);
    const target = nodes.get(edge.target);
    if (source && target) routes.push({ edge, source, target, lanes: lanesOf.get(edge) ?? [], sourceY: 0, targetY: 0 });
  }
  spreadPorts(routes);

  return {
    width: left - COLUMN_GAP + ARC_ROOM + MARGIN,
    height: totalHeight + 2 * MARGIN,
    nodes: [...nodes.values()],
    groups,
    edges: routes.map(({ edge, source, target, lanes, sourceY, targetY }) => ({
      source: edge.source,
      target: edge.target,
      edge,
      kind: isCycleEdge(cycleOf, edge.source, edge.target) ? 'cycle' : isDeferredOnly(edge) ? 'deferred' : 'edge',
      strokeWidth: strokeWidthFor(edge),
      path: source.column === target.column
        ? arcPath(source.x, source.width, sourceY, targetY)
        : routePath(
          { x: source.x + source.width, y: sourceY },
          lanes.map((lane) => ({ span: laneSpan.get(lane.column) ?? [0, 0], y: lane.center })),
          { x: target.x, y: targetY },
        ),
    })),
  };
}

/** Los módulos unidos por una flecha a `unit` (en cualquier sentido), incluido él. */
export function relatedTo(layout: DiagramLayout, unit: string): Set<string> {
  const related = new Set<string>([unit]);
  for (const edge of layout.edges) {
    if (edge.source === unit) related.add(edge.target);
    if (edge.target === unit) related.add(edge.source);
  }
  return related;
}
