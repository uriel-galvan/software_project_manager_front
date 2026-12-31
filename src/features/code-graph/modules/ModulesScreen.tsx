/**
 * SMART — la pantalla «Módulos» del Explorador: a la izquierda la lista de módulos, a la derecha el elegido con sus
 * pestañas (métodos y clases, dependencias, archivos, nota técnica). Todo el estado vive en la URL: `unit`, `mtab`,
 * `kind`, `sq`, `mp` y `sym=archivo::Nombre`, así que cada vista se comparte con el enlace.
 */
import { lazy, Suspense, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchModuleOverview } from '@/api/codegraph.api';
import { ErrorState } from '@/components/common/ErrorState';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import type { CodeGraph, CodeGraphLevel } from '@/types/codegraph';
import { SYMBOL_KINDS, type SymbolKind, type SymbolLink } from '@/types/codeModule';
import { edgeParam, neighboursOf } from '@/utils/codeGraph';
import { parseSymbolParam, symbolParam } from '@/utils/codeModule';
import { ModuleDocumentation } from '../ModuleDocumentation';
import { useDebounced } from '../useDebounced';
import { ModuleFiles } from './ModuleFiles';
import { ModuleHeader } from './ModuleHeader';
import { ModulePicker } from './ModulePicker';
import { ModuleTabs, parseModuleTab } from './ModuleTabs';
import { PAGE_SIZE, SymbolsTab } from './SymbolsTab';
import { useEnvironment } from '@/stores/hubSelectors';

const ModuleNeighbourhood = lazy(() => import('./ModuleNeighbourhood'));

interface ModulesScreenProps {
  slug: string;
  level: CodeGraphLevel;
  graph: CodeGraph;
}

function parseKind(value: string | null): SymbolKind | null {
  return SYMBOL_KINDS.find((kind) => kind === value) ?? null;
}

export function ModulesScreen({ slug, level, graph }: ModulesScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const [query, patch] = useRouteQuery();
  const requested = query.get('unit');
  const unit = graph.units.find((candidate) => candidate.name === requested) ?? null;
  const tab = parseModuleTab(query.get('mtab'));
  const kind = parseKind(query.get('kind'));
  const search = query.get('sq') ?? '';
  const page = Math.max(0, Number(query.get('mp')) || 0);
  const selected = parseSymbolParam(query.get('sym'));
  const [pickerQuery, setPickerQuery] = useState<string>('');
  const [draft, setDraft] = useDebounced(search, (value) => patch({ sq: value || undefined, mp: undefined }));

  const overview = useAsync(
    (signal) => (unit ? fetchModuleOverview(slug, unit.name, level, { kind: kind ?? undefined, q: search || undefined, offset: page * PAGE_SIZE, limit: PAGE_SIZE }, signal) : Promise.resolve(null)),
    [slug, unit?.name, level, kind, search, page],
  );
  const neighbours = useMemo(() => (unit ? neighboursOf(graph, unit.name) : null), [graph, unit]);

  const chooseUnit = (name: string): void => patch({ unit: name, mtab: undefined, kind: undefined, sq: undefined, mp: undefined, sym: undefined });
  const openSymbol = (file: string, qualname: string): void => patch({ sym: symbolParam(file, qualname) });
  const openLink = (link: SymbolLink): void => patch({ unit: link.module, sym: symbolParam(link.file, link.qualname), kind: undefined, sq: undefined, mp: undefined });

  let content: React.ReactNode = <p className="cg-muted" data-testid="module-hint">{t('UX.MOD_PICK_HINT')}</p>;
  if (unit) {
    const data = overview.data;
    let tabBody: React.ReactNode;
    if (overview.error instanceof ApiError && overview.error.status === 404) {
      tabBody = <p className="cg-notice" role="note">{t('UX.MOD_NOT_FOUND', { unit: unit.name })}</p>;
    } else if (overview.error) {
      tabBody = <ErrorState error={overview.error} onRetry={overview.reload} />;
    } else if (tab === 'deps' && neighbours) {
      tabBody = neighbours.incoming.length + neighbours.outgoing.length === 0 ? (
        <p className="cg-muted">{t('UX.MOD_DEPS_EMPTY')}</p>
      ) : (
        <>
          <p className="cg-muted">{t('UX.MOD_DEPS_HELP')}</p>
          <Suspense fallback={<div className="cg-flow-loading" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>}>
            <ModuleNeighbourhood unit={unit} incoming={neighbours.incoming} outgoing={neighbours.outgoing}
              onSelectUnit={chooseUnit} onOpenEdge={(source, target) => patch({ edge: edgeParam(source, target) })} />
          </Suspense>
        </>
      );
    } else if (tab === 'note') {
      tabBody = <ModuleDocumentation unit={unit.name} docs={graph.documentation[unit.name] ?? []} env={environment} />;
    } else if (overview.isLoading && !data) {
      tabBody = <p className="cg-muted" role="status">{t('UX.MOD_LOADING')}</p>;
    } else if (data && tab === 'files') {
      tabBody = <ModuleFiles files={data.files} onOpen={(file) => patch({ mtab: undefined, sq: file, mp: undefined })} />;
    } else if (data) {
      tabBody = (
        <SymbolsTab slug={slug} level={level} unit={unit.name} overview={data} kind={kind} search={draft} page={page}
          selected={selected} onKind={(value) => patch({ kind: value ?? undefined, mp: undefined })} onSearch={setDraft}
          onPage={(next) => patch({ mp: next ? String(next) : undefined })} onOpen={openSymbol} onOpenLink={openLink}
          onClose={() => patch({ sym: undefined })} />
      );
    }
    content = (
      <>
        <ModuleHeader info={data?.info ?? { name: unit.name, label: unit.label, files: unit.files, lines: unit.lines, classes: unit.classes, functions: unit.functions, methods: unit.methods, endpoints: unit.endpoints, role: unit.role, models: unit.models }} unit={unit.name} />
        <ModuleTabs tab={tab} onChange={(next) => patch({ mtab: next === 'symbols' ? undefined : next })} />
        <div role="tabpanel" id={`mod-panel-${tab}`} aria-labelledby={`mod-tab-${tab}`}>{tabBody}</div>
      </>
    );
  }
  return (
    <div className="cg-modules" data-testid="modules-screen">
      <ModulePicker units={graph.units} selected={unit?.name ?? null} query={pickerQuery} onQuery={setPickerQuery} onSelect={chooseUnit} />
      <section className="cp-card cg-panel cg-modules-main">{content}</section>
    </div>
  );
}
