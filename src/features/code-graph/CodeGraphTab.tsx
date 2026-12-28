/**
 * SMART — pestaña «Código» de la ficha de servicio: dependencias entre los módulos del código según el
 * último `docpipe check` (análisis estático, sin IA). El módulo elegido vive en la URL (`?unit=`); al elegirlo se ve
 * su detalle y la documentación del hub que le corresponde.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchCodeGraph } from '@/api/codegraph.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { cycleExample, domainOnly, graphTotals, hasRoles, matrixUnits, neighboursOf } from '@/utils/codeGraph';
import { layoutDiagram } from '@/utils/codeGraphLayout';
import { CodeGraphGuide } from './CodeGraphGuide';
import { CodeGraphSummary } from './CodeGraphSummary';
import { CodeGraphViewSwitch } from './CodeGraphViewSwitch';
import { DependencyDiagram } from './DependencyDiagram';
import { DependencyMatrix } from './DependencyMatrix';
import { ModuleDocumentation } from './ModuleDocumentation';
import { ModuleNeighbours } from './ModuleNeighbours';
import { useGuidePreference } from './useGuidePreference';
import './code-graph.css';

interface CodeGraphTabProps {
  slug: string;
}

export function CodeGraphTab({ slug }: CodeGraphTabProps): React.ReactElement {
  const { t } = useTranslation();
  const [query, patch] = useRouteQuery();
  const graph = useAsync((signal) => fetchCodeGraph(slug, signal), [slug]);
  const [isGuideOpen, setGuideOpen] = useGuidePreference();
  const { environment } = useHub();

  const data = graph.data;
  const requested = query.get('unit');
  const selectedUnit = data?.units.find((unit) => unit.name === requested) ?? null;
  const isOnlyConnected = query.get('all') !== '1';
  const view = query.get('view') === 'matrix' ? 'matrix' : 'diagram';
  const canFilterDomain = data ? hasRoles(data) : false;
  const isDomainOnly = canFilterDomain && query.get('domain') === '1';
  // Lo que se dibuja: todo el grafo, o solo el negocio (sin infraestructura ni herramientas) y sus ciclos.
  const shown = useMemo(() => (data && isDomainOnly ? domainOnly(data) : data), [data, isDomainOnly]);
  const units = useMemo(() => (shown ? matrixUnits(shown, isOnlyConnected) : []), [shown, isOnlyConnected]);
  const layout = useMemo(
    () => (shown && view === 'diagram' ? layoutDiagram(units, shown.edges, shown.cycles) : null),
    [shown, units, view],
  );
  const totals = useMemo(() => (data ? graphTotals(data) : null), [data]);
  const example = useMemo(() => (data ? cycleExample(data) : null), [data]);
  const neighbours = useMemo(
    () => (data && selectedUnit ? neighboursOf(data, selectedUnit.name) : null),
    [data, selectedUnit],
  );
  const selectUnit = (unit: string | undefined): void => patch({ unit });
  const toggleOnlyConnected = (value: boolean): void => patch({ all: value ? undefined : '1' });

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

  return (
    <div className="cg-page" data-testid="code-graph">
      <CodeGraphGuide
        slug={slug}
        example={example}
        isOpen={isGuideOpen}
        onToggle={setGuideOpen}
        onSelectUnit={selectUnit}
      />
      <CodeGraphSummary graph={data} totals={totals} onSelectUnit={selectUnit} />
      {selectedUnit && neighbours ? (
        <>
          <ModuleNeighbours
            unit={selectedUnit}
            neighbours={neighbours}
            onSelectUnit={selectUnit}
            onClose={() => selectUnit(undefined)}
          />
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
        onChange={(next) => patch({ view: next === 'matrix' ? 'matrix' : undefined })}
        canFilterDomain={canFilterDomain}
        isDomainOnly={isDomainOnly}
        onToggleDomainOnly={(value) => patch({ domain: value ? '1' : undefined })}
      />
      {layout ? (
        <DependencyDiagram
          layout={layout}
          selected={selectedUnit?.name ?? null}
          isOnlyConnected={isOnlyConnected}
          onSelectUnit={selectUnit}
          onToggleOnlyConnected={toggleOnlyConnected}
        />
      ) : (
        <DependencyMatrix
          units={units}
          edges={(shown ?? data).edges}
          cycles={(shown ?? data).cycles}
          selected={selectedUnit?.name ?? null}
          isOnlyConnected={isOnlyConnected}
          onSelectUnit={selectUnit}
          onToggleOnlyConnected={toggleOnlyConnected}
        />
      )}
    </div>
  );
}
