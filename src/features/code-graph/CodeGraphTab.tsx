/**
 * SMART — pestaña «Código» de la ficha de servicio: dependencias entre los módulos del código según el
 * último `docpipe check` (análisis estático, sin IA). El módulo elegido vive en la URL (`?unit=`); al elegirlo se ve
 * su detalle y la documentación del hub que le corresponde.
 */
import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchCodeGraph, fetchConsumers, retractConsumers } from '@/api/codegraph.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useEnvironment, useNotify } from '@/stores/hubSelectors';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import {
  cycleExample, domainOnly, edgeParam, graphTotals, hasRoles, matrixUnits, neighboursOf, parseEdgeParam,
} from '@/utils/codeGraph';
import { CodeCommunitiesSection } from './CodeCommunitiesSection';
import { CodeGraphGuide } from './CodeGraphGuide';
import { CodeGraphSummary } from './CodeGraphSummary';
import { CodeKpis } from './CodeKpis';
import { CodeGraphViewSwitch, type CodeGraphView } from './CodeGraphViewSwitch';
import { ConsumerCoverage } from './ConsumerCoverage';
import { ConsumerDeclarationModal } from './ConsumerDeclarationModal';
import { DependencyMatrix } from './DependencyMatrix';
import { EdgeDetailScreen } from './edge/EdgeDetailScreen';
import { ExplorerScreens, parseScreen } from './ExplorerScreens';
import { FlowLegend } from './flow/FlowLegend';
import { buildFlowModel, defaultThreshold, parseThreshold, BIG_GRAPH } from './flow/flowModel';
import { MapToolbar } from './MapToolbar';
import { parseMode, parseOrder } from './matrixModel';
import { ModuleDocumentation } from './ModuleDocumentation';
import { FlowsScreen } from './flows/FlowsScreen';
import { ModulesScreen } from './modules/ModulesScreen';
import { ModuleNeighbours } from './ModuleNeighbours';
import { UnitRoleModal } from './UnitRoleModal';
import { useGuidePreference } from './useGuidePreference';
import './code-graph.css';

/** React Flow, ELK y su hoja de estilos van en un chunk aparte: solo se bajan al abrir el diagrama. */
const DependencyFlow = lazy(() => import('./flow/DependencyFlow'));

/** La vista vive en la URL (`?view=matrix|groups`); sin ella, el diagrama. */
function parseView(value: string | null): CodeGraphView {
  return value === 'matrix' || value === 'groups' ? value : 'diagram';
}

interface CodeGraphTabProps {
  slug: string;
}

export function CodeGraphTab({ slug }: CodeGraphTabProps): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  const level = query.get('level') === 'subpackage' ? 'subpackage' : 'app';
  const graph = useAsync((signal) => fetchCodeGraph(slug, level, signal), [slug, level]);
  const [isGuideOpen, setGuideOpen] = useGuidePreference();
  const environment = useEnvironment();
  const notify = useNotify();
  const [isEditingRole, setEditingRole] = useState<boolean>(false);
  const [isDeclaring, setDeclaring] = useState<boolean>(false);
  // Si el servicio no tiene frontends que lo llamen, `null` y el panel no sale. Un error aquí no tumba el grafo.
  const consumers = useAsync((signal) => fetchConsumers(slug, signal), [slug]);

  const data = graph.data;
  const requested = query.get('unit');
  const selectedUnit = data?.units.find((unit) => unit.name === requested) ?? null;
  const isOnlyConnected = query.get('all') !== '1';
  const view = parseView(query.get('view'));
  const canFilterDomain = data ? hasRoles(data) : false;
  const isDomainOnly = canFilterDomain && query.get('domain') === '1';
  // Lo que se dibuja: todo el grafo, o solo el negocio (sin infraestructura ni herramientas) y sus ciclos.
  const shown = useMemo(() => (data && isDomainOnly ? domainOnly(data) : data), [data, isDomainOnly]);
  const units = useMemo(() => (shown ? matrixUnits(shown, isOnlyConnected) : []), [shown, isOnlyConnected]);
  const threshold = parseThreshold(query.get('min'), units.length);
  const search = query.get('q') ?? '';
  const isFocused = query.get('focus') === '1' && selectedUnit !== null;
  const documented = useMemo(() => new Set(Object.keys(data?.documentation ?? {})), [data]);
  const flowModel = useMemo(
    () => (shown && view === 'diagram' ? buildFlowModel(shown, {
      minImports: threshold, isOnlyConnected, query: search, focusUnit: isFocused ? (selectedUnit?.name ?? null) : null,
      documented,
    }) : null),
    [shown, view, threshold, isOnlyConnected, search, isFocused, selectedUnit, documented],
  );
  const totals = useMemo(() => (data ? graphTotals(data) : null), [data]);
  const example = useMemo(() => (data ? cycleExample(data) : null), [data]);
  const neighbours = useMemo(
    () => (data && selectedUnit ? neighboursOf(data, selectedUnit.name) : null),
    [data, selectedUnit],
  );
  const openedEdge = parseEdgeParam(query.get('edge'));
  const openEdge = (source: string, target: string): void => patch({ edge: edgeParam(source, target) });
  const selectUnit = (unit: string | undefined): void => patch({ unit });
  const toggleOnlyConnected = (value: boolean): void => patch({ all: value ? undefined : '1' });
  const matrixPair = parseEdgeParam(query.get('mpair'));

  if (graph.error) {
    return <div className="cg-page"><ErrorState error={graph.error} onRetry={graph.reload} /></div>;
  }
  if (!data || !totals) {
    return (
      <div className="cg-page" role="status" aria-label={t('CODEGRAPH.LOADING')}>
        <div className="cp-card"><TableSkeleton columns="2fr repeat(8, 1fr)" rows={8} /></div>
      </div>
    );
  }
  if (!data.isAvailable) {
    return (
      <div className="cg-page">
        <div className="cp-card">
          <EmptyState
            icon="account_tree"
            title={t('CODEGRAPH.EMPTY_TITLE')}
            body={data.commit ? t('CODEGRAPH.EMPTY_OLD_CHECK', { commit: data.commit.slice(0, 12) }) : t('CODEGRAPH.EMPTY_BODY')}
          />
        </div>
      </div>
    );
  }

  const screen = parseScreen(query.get('screen'));
  const screens = (
    <ExplorerScreens screen={screen} onChange={(next) => patch({ screen: next === 'map' ? undefined : next })} />
  );
  if (screen === 'flows' && !openedEdge) {
    return <div className="cg-page" data-testid="code-graph">{screens}<FlowsScreen slug={slug} level={level} /></div>;
  }
  if (screen === 'modules' && !openedEdge) {
    return <div className="cg-page" data-testid="code-graph">{screens}<ModulesScreen slug={slug} level={level} graph={data} /></div>;
  }

  if (openedEdge) {
    return (
      <EdgeDetailScreen
        slug={slug}
        level={level}
        source={openedEdge[0]}
        target={openedEdge[1]}
        onBack={() => patch({ edge: undefined })}
        onOpenEdge={openEdge}
      />
    );
  }

  return (
    <div className="cg-page" data-testid="code-graph">
      {screens}
      <CodeKpis graph={data} totals={totals} />
      <CodeGraphGuide
        slug={slug}
        example={example}
        isOpen={isGuideOpen}
        onToggle={setGuideOpen}
        onSelectUnit={selectUnit}
      />
      {data.snapshotsDiffer ? (
        <p className="cg-muted" role="note" data-testid="code-snapshots-differ">
          {t('CODEGRAPH.SNAPSHOTS_DIFFER', {
            graph: data.snapshotsDiffer.codeGraph.slice(0, 12), data: data.snapshotsDiffer.dataModel.slice(0, 12),
          })}
        </p>
      ) : null}
      {consumers.data ? (
        <ConsumerCoverage
          coverage={consumers.data}
          onDeclare={() => setDeclaring(true)}
          onRetract={() => {
            retractConsumers(slug)
              .then(() => {
                notify(t('CODEGRAPH.CONSUMERS.RETRACTED'), 'success');
                consumers.reload();
              })
              .catch((cause: unknown) => notify(cause instanceof Error ? cause.message : String(cause), 'error'));
          }}
        />
      ) : null}
      {isDeclaring ? (
        <ConsumerDeclarationModal
          slug={slug}
          onClose={() => setDeclaring(false)}
          onSaved={() => {
            setDeclaring(false);
            notify(t('CODEGRAPH.CONSUMERS.SAVED'), 'success');
            consumers.reload();
          }}
        />
      ) : null}
      <CodeGraphSummary graph={data} totals={totals} onSelectUnit={selectUnit} />
      {selectedUnit && neighbours ? (
        <>
          <ModuleNeighbours
            unit={selectedUnit}
            neighbours={neighbours}
            onSelectUnit={selectUnit}
            onOpenEdge={openEdge}
            onClose={() => selectUnit(undefined)}
            onEditRole={() => setEditingRole(true)}
          />
          {isEditingRole ? (
            <UnitRoleModal
              slug={slug}
              unit={selectedUnit}
              onClose={() => setEditingRole(false)}
              onSaved={(isOverride) => {
                setEditingRole(false);
                notify(t(isOverride ? 'CODEGRAPH.ROLE_EDIT.SAVED' : 'CODEGRAPH.ROLE_EDIT.RESTORED'), 'success');
                graph.reload();
              }}
            />
          ) : null}
          <ModuleDocumentation
            unit={selectedUnit.name}
            docs={data.documentation[selectedUnit.name] ?? []}
            env={environment}
          />
        </>
      ) : (
        <p className="cg-muted">{t('CODEGRAPH.PICK_HINT')}</p>
      )}
      <CodeGraphViewSwitch
        view={view}
        onChange={(next) => patch({ view: next === 'diagram' ? undefined : next })}
        canFilterDomain={canFilterDomain}
        isDomainOnly={isDomainOnly}
        onToggleDomainOnly={(value) => patch({ domain: value ? '1' : undefined })}
        canSplitSubpackages={data.hasSubpackages}
        isSplit={level === 'subpackage'}
        onToggleSplit={(value) => patch({ level: value ? 'subpackage' : undefined, unit: undefined })}
      />
      {view === 'groups' ? (
        <CodeCommunitiesSection slug={slug} level={level} selected={selectedUnit?.name ?? null} onSelectUnit={selectUnit} />
      ) : flowModel ? (
        <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.DIAGRAM.TITLE')}>
          <div className="cg-heading">
            <h2>{t('CODEGRAPH.DIAGRAM.TITLE')}</h2>
            <label className="cg-toggle">
              <input type="checkbox" checked={isOnlyConnected} onChange={(event) => toggleOnlyConnected(event.target.checked)} />
              {t('CODEGRAPH.MATRIX.ONLY_CONNECTED')}
            </label>
          </div>
          <MapToolbar
            query={search}
            onQuery={(value) => patch({ q: value || undefined })}
            matches={flowModel.matches}
            threshold={threshold}
            onThreshold={(value) => patch({ min: value === defaultThreshold(units.length) ? undefined : String(value) })}
            hiddenEdges={flowModel.hiddenEdges}
            canFocus={selectedUnit !== null && units.length >= BIG_GRAPH}
            isFocused={isFocused}
            onToggleFocus={(value) => patch({ focus: value ? '1' : undefined })}
          />
          <p className="cg-muted">{t('UX.EXPLORER_LEGEND_HELP')}</p>
          <FlowLegend />
          <Suspense fallback={<div className="cg-flow-loading" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>}>
            <DependencyFlow
              slug={slug}
              level={level}
              model={flowModel}
              selected={selectedUnit?.name ?? null}
              onSelectUnit={selectUnit}
              onOpenEdge={openEdge}
            />
          </Suspense>
        </section>
      ) : (
        <DependencyMatrix
          units={units}
          edges={(shown ?? data).edges}
          cycles={(shown ?? data).cycles}
          selected={selectedUnit?.name ?? null}
          isOnlyConnected={isOnlyConnected}
          order={parseOrder(query.get('msort'))}
          mode={parseMode(query.get('mmode'))}
          pair={matrixPair}
          onSelectUnit={selectUnit}
          onToggleOnlyConnected={toggleOnlyConnected}
          onOrder={(order) => patch({ msort: order === 'weight' ? 'weight' : undefined })}
          onMode={(mode) => patch({ mmode: mode === 'pairs' ? 'pairs' : undefined })}
          onPair={(pair) => patch({ mpair: pair ? edgeParam(pair[0], pair[1]) : undefined })}
          onOpenEdge={openEdge}
        />
      )}
    </div>
  );
}
