/**
 * SMART — nivel global del modelo de datos de un servicio: diagrama (o mapa de módulos), resumen por
 * módulo, señales entre módulos, lista filtrable de modelos y el detalle de uno con su módulo asignable.
 */
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMapDocument, fetchModelDetail, fetchServiceDocument } from '@/api/datamodel.api';
import { ErrorState } from '@/components/common/ErrorState';
import { Segmented } from '@/components/common/Segmented';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import { useDataCache } from '@/stores/dataCacheStore';
import { serviceScope, useServiceSelection } from '@/stores/selectionStore';
import type { DataView, MapDocument, ServiceDocument } from '@/types/datamodel';
import { EMPTY_MODEL_FILTERS, filterModels, markdownFileName, moduleOptions } from '@/utils/datamodel';
import { outgoingAsGraph } from '@/utils/datamodelSignals';
import { ArchitectureViewSwitch } from './ArchitectureViewSwitch';
import { DataModulePage } from './DataModulePage';
import { DataHeader } from './DataHeader';
import { DiagramSection } from './DiagramSection';
import { ModelBlock } from './ModelBlock';
import { ModelFiltersBar } from './ModelFiltersBar';
import { ModelList } from './ModelList';
import { ModuleSummaryTable } from './ModuleSummaryTable';
import { SignalEdges } from './SignalEdges';
import { useAssignModule } from './useAssignModule';
import { useDataMarkdown } from './useDataMarkdown';
import './data-model.css';
import './erd.css';

interface DataModelPageProps {
  slug: string;
  environment: string;
  view: DataView;
  onChangeView: (view: DataView) => void;
  onOpenModule: (moduleKey: string) => void;
  /** Vuelve a Arquitectura · Código del servicio. */
  onOpenCode: () => void;
}

export function DataModelPage(props: DataModelPageProps): React.ReactElement {
  const { t } = useTranslation();
  const { slug, environment, view } = props;
  const { filters, selectedModel: selected, openModuleKey, setFilters, setSelectedModel: setSelected, setOpenModuleKey } =
    useServiceSelection(serviceScope(environment, slug));

  const request = useCachedAsync<ServiceDocument | MapDocument>(
    `${slug}/${environment}/doc/${view}`,
    (signal) => (view === 'mapa'
      ? fetchMapDocument(slug, { environment }, signal)
      : fetchServiceDocument(slug, { environment }, signal)),
  );
  // El diagrama de módulos sale de las aristas del mapa; en la vista del mapa es el mismo documento.
  const mapRequest = useCachedAsync<MapDocument>(`${slug}/${environment}/doc/mapa`, (signal) => fetchMapDocument(slug, { environment }, signal));
  const markdown = useDataMarkdown(slug, view, undefined, environment);
  const detail = useCachedAsync(
    `${slug}/model/${selected ?? ''}`,
    (signal) => (selected ? fetchModelDetail(slug, selected, signal) : Promise.resolve(null)),
  );

  const { reload: reloadDocument } = request;
  const { reload: reloadMarkdown } = markdown;
  const { reload: reloadMap } = mapRequest;
  const { reload: reloadDetail } = detail;
  // Tras asignar un módulo se vence todo lo del servicio en la caché (otras pantallas lo revalidan al abrirse)
  // y se vuelve a leer lo visible: así la pantalla cambia sin recargar la página.
  const refresh = useCallback((): void => {
    useDataCache.getState().invalidate(`${slug}/`);
    reloadDocument();
    reloadMarkdown();
    reloadMap();
    reloadDetail();
  }, [slug, reloadDocument, reloadMarkdown, reloadMap, reloadDetail]);
  const assign = useAssignModule(slug, refresh);

  const doc = request.data;
  const options = doc ? moduleOptions(doc.modules) : [];
  const title = t('DATAMODEL.TITLE', { service: slug });

  return (
    <section className="dm-page">
      <ArchitectureViewSwitch onOpenCode={props.onOpenCode} />
      <DataHeader title={title} meta={doc}>
        <Segmented<DataView>
          ariaLabel={t('DATAMODEL.VIEW')}
          value={view}
          onChange={props.onChangeView}
          options={[
            { value: 'servicio', label: t('DATAMODEL.VIEW_SERVICE') },
            { value: 'mapa', label: t('DATAMODEL.VIEW_MAP') },
          ]}
        />
      </DataHeader>
      <DiagramSection
        title={view === 'mapa' ? t('DATAMODEL.MAP_TITLE') : t('DATAMODEL.DIAGRAM_TITLE')}
        markdown={markdown}
        fileName={markdownFileName(slug, view)}
        edges={mapRequest.data?.edges ?? null}
        slug={slug}
        environment={environment}
      />
      {request.error ? (
        <ErrorState error={request.error} onRetry={request.reload} />
      ) : doc === null ? (
        <TableSkeleton columns="1fr 1fr 1fr" rows={5} />
      ) : (
        <>
          <ModuleSummaryTable rows={doc.modules} models={'models' in doc ? doc.models : []}
            openKey={openModuleKey} onToggle={setOpenModuleKey}
            renderModule={(moduleKey) => (
              <DataModulePage embedded key={`${moduleKey}/${environment}`} slug={slug} moduleKey={moduleKey}
                environment={environment} onOpenModule={setOpenModuleKey} />
            )} />
          {'edges' in doc ? <SignalEdges edges={doc.edges} title={t('DATAMODEL.SIGNALS_TITLE')} /> : (
            <section className="cp-card dm-panel" aria-label={t('DATAMODEL.MODELS_TITLE')}>
              <h2>{t('DATAMODEL.MODELS_TITLE')}</h2>
              <ModelFiltersBar
                filters={filters}
                modules={options}
                onChange={setFilters}
                onClear={() => setFilters(EMPTY_MODEL_FILTERS)}
              />
              <div className="dm-wb">
                <ModelList models={filterModels(doc.models, filters)} selected={selected} onSelect={setSelected}
                  isFiltering={JSON.stringify(filters) !== JSON.stringify(EMPTY_MODEL_FILTERS)} />
                <div className="dm-wb-main">
                  {selected ? (

                detail.error ? (
                  <ErrorState error={detail.error} onRetry={detail.reload} />
                ) : detail.data ? (
                  <ModelBlock
                    slug={slug}
                    model={detail.data}
                    relations={outgoingAsGraph(detail.data.label, detail.data.relations)}
                    incoming={detail.data.incoming_relations}
                    description={detail.data.doc}
                    moduleOptions={options}
                    canAssign={assign.canAssign}
                    isAssigning={assign.isRunningFor(detail.data.label)}
                    assignError={assign.errorFor(detail.data.label)}
                    onAssign={(moduleKey) => void assign.assign(detail.data?.label ?? selected, moduleKey)}
                  />
                ) : (
                  <TableSkeleton columns="1fr 1fr" rows={4} />
                )
                  ) : <p className="dm-muted dm-wb-empty">{t('DATAMODEL.PICK_MODEL')}</p>}
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </section>
  );
}
