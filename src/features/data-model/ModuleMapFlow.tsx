/**
 * SMART — el mapa de módulos del modelo de datos con React Flow: un nodo por módulo (o servicio externo), una flecha por par
 * con lo que cuenta cada señal (datos, uso, servicios), chips para encender o apagar señales y, al elegir un módulo, sus
 * conexiones. Se carga con `import()` junto con React Flow.
 */
import { MarkerType, type EdgeTypes, type NodeTypes } from '@xyflow/react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModuleEdge, Signal } from '@/types/datamodel';
import { buildModuleMap, NONE_NODE_ID, type MapNode } from '@/utils/datamodelMap';
import { SIGNALS } from '@/utils/datamodelSignals';
import { DependencyEdge, type DependencyEdgeType } from '../code-graph/flow/DependencyEdge';
import { FlowCanvas } from '../code-graph/flow/FlowCanvas';
import { NODE_HEIGHT, nodeWidth } from '../code-graph/flow/flowModel';
import { ModuleNode, type ModuleNodeType } from '../code-graph/flow/ModuleNode';
import { useFlowLayout } from '../code-graph/flow/useFlowLayout';
import { LinkEvidencePanel } from './LinkEvidencePanel';
import { ModuleMapPanel } from './ModuleMapPanel';
import type { Environment } from '@/types/api';

const NODE_TYPES: NodeTypes = { module: ModuleNode };
const EDGE_TYPES: EdgeTypes = { dependency: DependencyEdge };

interface ModuleMapFlowProps {
  edges: readonly ModuleEdge[];
  slug: string;
  environment: Environment;
}

/** El hub nombra «sin módulo» con `-`. */
const apiId = (id: string): string => (id === NONE_NODE_ID ? '-' : id);

export default function ModuleMapFlow({ edges, slug, environment }: ModuleMapFlowProps): React.ReactElement {
  const { t } = useTranslation();
  const [enabled, setEnabled] = useState<ReadonlySet<Signal>>(new Set(SIGNALS));
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [link, setLink] = useState<{ source: string; target: string } | null>(null);
  const map = useMemo(() => buildModuleMap(edges, enabled), [edges, enabled]);
  const nodeName = (node: MapNode): string => (node.kind === 'none' ? t('DATAMODEL.NO_MODULE') : node.label);
  const byId = useMemo(() => new Map(map.nodes.map((node) => [node.id, node])), [map.nodes]);
  const focus = useMemo(() => new Set(selected.filter((id) => byId.has(id))), [selected, byId]);
  /** Clic simple elige solo ese módulo; con Ctrl, ⌘ o Mayús lo suma o lo quita de la selección. */
  const pick = (id: string, additive = false): void => setSelected((current) => (additive
    ? (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]) : [id]));
  const state = useFlowLayout({
    nodes: map.nodes.map((node) => ({ id: node.id, width: nodeWidth(nodeName(node)), height: NODE_HEIGHT })),
    edges: map.links.map((link) => ({ id: link.id, source: link.source, target: link.target })),
  });
  const layout = state.layout;
  const related = useMemo(() => {
    if (focus.size === 0) return null;
    const ids = new Set<string>(focus);
    for (const link of map.links) {
      if (focus.has(link.source)) ids.add(link.target);
      if (focus.has(link.target)) ids.add(link.source);
    }
    return ids;
  }, [map.links, focus]);

  const nodes = useMemo<ModuleNodeType[]>(() => (layout ? map.nodes.map((node) => ({
    id: node.id, type: 'module', position: layout.positions[node.id] ?? { x: 0, y: 0 },
    width: nodeWidth(nodeName(node)), height: NODE_HEIGHT,
    data: {
      label: nodeName(node), fullName: node.id === NONE_NODE_ID ? nodeName(node) : node.id, cycle: null, isDocumented: false,
      role: node.kind === 'module' ? null : 'infra', isSelected: focus.has(node.id), isDimmed: related ? !related.has(node.id) : false,
      isMatch: false, ariaLabel: t('UX.EXPLORER_NODE_ARIA', { unit: nodeName(node) }), onSelect: pick, onOpen: pick,
    },
  })) : []), [layout, map.nodes, focus, related, t]);

  const flowEdges = useMemo<DependencyEdgeType[]>(() => (layout ? map.links.map((link) => {
    const direction = focus.has(link.source) ? 'out' : focus.has(link.target) ? 'in' : null;
    const color = direction === 'in' ? 'var(--cp-warning)' : direction === 'out' ? 'var(--cp-primary-500)' : 'var(--cp-text-muted)';
    const text = SIGNALS.flatMap((signal) => (link.counts[signal] ? [`${t(`UX.MODMAP_SIGNAL_${signal}`)} ${link.counts[signal]}`] : [])).join(' · ');
    return {
      id: link.id, type: 'dependency', source: link.source, target: link.target,
      markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 },
      style: { strokeWidth: Math.min(4, 1 + Math.log2(Math.max(1, link.weight)) / 2) },
      data: {
        direction, imports: link.weight, labelText: text, isCycle: false, isDeferredOnly: false, isActive: direction !== null,
        isDimmed: focus.size > 0 && direction === null, hasLabel: focus.size === 0 ? map.links.length <= 30 : direction !== null,
        route: layout.routes[link.id] ?? null, labelTitle: text, onOpen: () => setLink({ source: link.source, target: link.target }),
      },
    };
  }) : []), [layout, map.links, focus, t]);

  const toggle = (signal: Signal): void => setEnabled((current) => {
    const next = new Set(current);
    if (!next.delete(signal)) next.add(signal);
    return next;
  });
  const selectedNodes = [...focus].flatMap((id) => byId.get(id) ?? []);
  const linkSource = link ? byId.get(link.source) : undefined;
  const linkTarget = link ? byId.get(link.target) : undefined;
  const canvas = state.error ? <div className="cg-flow cg-flow-state" role="alert">{t('UX.EXPLORER_LAYOUT_ERROR')}</div>
    : !layout ? <div className="cg-flow cg-flow-state" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div> : (
      <FlowCanvas<ModuleNodeType, DependencyEdgeType>
        nodes={nodes} edges={flowEdges} nodeTypes={NODE_TYPES} edgeTypes={EDGE_TYPES}
        ariaLabel={t('UX.MODMAP_ARIA', { count: map.nodes.length })} layoutKey={state.key}
        height={Math.min(760, Math.max(420, layout.height + 40))} hasMiniMap={map.nodes.length > 12}
        onNodeClick={(event, node) => pick(node.id, event.ctrlKey || event.metaKey || event.shiftKey)}
        onPaneClick={() => setSelected([])}
      />
    );
  return (
    <div className="dm-map">
      <div className="dm-map-chips" role="group" aria-label={t('UX.MODMAP_SIGNALS')}>
        {SIGNALS.map((signal) => (
          <button key={signal} type="button" className={`cp-btn ${enabled.has(signal) ? 'cp-btn--primary' : 'cp-btn--ghost'}`}
            aria-pressed={enabled.has(signal)} title={t(`DATAMODEL.SIGNAL.${signal}.HELP`)} onClick={() => toggle(signal)}>
            {enabled.has(signal) ? '✓ ' : ''}{t(`UX.MODMAP_SIGNAL_${signal}`)}
          </button>
        ))}
        <span className="dm-muted dm-map-hint">{t('UX.MODMAP_MULTI_HINT')}</span>
        <button type="button" className="cp-btn cp-btn--ghost dm-map-all"
          onClick={() => { setEnabled(new Set(SIGNALS)); setSelected([]); }}>{t('UX.MODMAP_SHOW_ALL')}</button>
      </div>
      {map.nodes.length === 0 ? <p className="dm-muted">{t('UX.MODMAP_EMPTY')}</p> : (
        <div className={selectedNodes.length > 0 ? 'cg-flow-layout' : undefined}>
          {canvas}
          {selectedNodes.length > 0 ? (
            <ModuleMapPanel selection={selectedNodes} nodeName={nodeName} nodes={byId} links={map.links} onSelect={(id) => pick(id)}
              onClear={() => setSelected([])}
              onOpenLink={(source, target) => setLink({ source, target })} activeLink={link ? `${link.source}>${link.target}` : null} />
          ) : null}
        </div>
      )}
      {linkSource && linkTarget ? (
        <LinkEvidencePanel slug={slug} environment={environment} source={apiId(linkSource.id)} target={apiId(linkTarget.id)}
          sourceName={nodeName(linkSource)} targetName={nodeName(linkTarget)} onClose={() => setLink(null)} />
      ) : null}
    </div>
  );
}
