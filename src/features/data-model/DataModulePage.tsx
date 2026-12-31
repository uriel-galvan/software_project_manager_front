/**
 * SMART — el modelo de datos de UN módulo: diagrama, «Significado» (nota `datos`), relaciones
 * declaradas, cada modelo con sus tablas, relaciones con otros módulos y las tres señales por separado.
 */
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchMapDocument, fetchModuleDocument } from '@/api/datamodel.api';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import { useDataCache } from '@/stores/dataCacheStore';
import { moduleScope, useModuleSelection } from '@/stores/selectionStore';
import { markdownFileName, moduleOptions } from '@/utils/datamodel';
import { relationsOfModel } from '@/utils/datamodelSignals';
import { ArchitectureViewSwitch } from './ArchitectureViewSwitch';
import { DataHeader } from './DataHeader';
import { DiagramSection } from './DiagramSection';
import { MeaningSection } from './MeaningSection';
import { ModelBlock } from './ModelBlock';
import { ModelList } from './ModelList';
import { RelationsTable } from './RelationsTable';
import { SignalEdges } from './SignalEdges';
import { useAssignModule } from './useAssignModule';
import { useDataMarkdown } from './useDataMarkdown';
import './data-model.css';
import './erd.css';

interface DataModulePageProps {
  slug: string;
  moduleKey: string;
  environment: string;
  onOpenModule: (moduleKey: string) => void;
  /** Vuelve a Arquitectura · Código del servicio. */
  onOpenCode?: () => void;
  /** Dibujado dentro de otra pantalla (el desplegable de Módulos): sin selector Código | Datos. */
  embedded?: boolean;
}

export function DataModulePage({ slug, moduleKey, environment, onOpenModule, onOpenCode, embedded = false }: DataModulePageProps): React.ReactElement {
  const { t } = useTranslation();
  const { selectedModel: selected, tab, setTab, setSelectedModel: setSelected } = useModuleSelection(moduleScope(environment, slug, moduleKey));
  const request = useCachedAsync(
    `${slug}/${environment}/module/${moduleKey}`,
    (signal) => fetchModuleDocument(slug, moduleKey, { environment }, signal),
  );
  // Los módulos a los que se puede mover un modelo: el documento de módulo no los lista.
  const catalog = useCachedAsync(`${slug}/${environment}/doc/mapa`, (signal) => fetchMapDocument(slug, { environment }, signal));
  const markdown = useDataMarkdown(slug, 'servicio', moduleKey, environment);

  const { reload: reloadDocument } = request;
  const { reload: reloadMarkdown } = markdown;
  const { reload: reloadCatalog } = catalog;
  const refresh = useCallback((): void => {
    useDataCache.getState().invalidate(`${slug}/`);
    reloadDocument();
    reloadMarkdown();
    reloadCatalog();
  }, [slug, reloadDocument, reloadMarkdown, reloadCatalog]);
  const assign = useAssignModule(slug, refresh);

  if (request.error) return <ErrorState error={request.error} onRetry={request.reload} />;
  const doc = request.data;
  if (doc === null) return <section className="dm-page"><TableSkeleton columns="1fr 1fr 1fr" rows={6} /></section>;

  const current = doc.models.find((model) => model.label === selected) ?? doc.models[0] ?? null;
  const listed = doc.models.map((model) => ({ ...model, endpoint_count: model.endpoints.length }));
  const options = moduleOptions(catalog.data?.modules ?? []);
  const name = doc.module?.name ?? moduleKey;
  const neighborModule = (label: string): string | undefined => doc.neighbors.find((item) => item.label === label)?.module?.key;

  return (
    <section className="dm-page">
      {embedded || !onOpenCode ? null : <ArchitectureViewSwitch onOpenCode={onOpenCode} />}
      <DataHeader title={t('DATAMODEL.MODULE_TITLE', { module: name })} meta={doc} />
      <nav className="dm-tabs" aria-label={t('DATAMODEL.TABS')}>
        <button type="button" className="dm-tab" aria-pressed={tab === 'models'} onClick={() => setTab('models')}>{t('DATAMODEL.MODELS_TITLE')}</button>
        <button type="button" className="dm-tab" aria-pressed={tab === 'diagram'} onClick={() => setTab('diagram')}>{t('DATAMODEL.DIAGRAM_TITLE')}</button>
        <button type="button" className="dm-tab" aria-pressed={tab === 'meaning'} onClick={() => setTab('meaning')}>{t('DATAMODEL.MEANING')}</button>
        <button type="button" className="dm-tab" aria-pressed={tab === 'relations'} onClick={() => setTab('relations')}>{t('DATAMODEL.TAB_RELATIONS')}</button>
      </nav>
      {tab === 'models' ? (
      <section aria-label={t('DATAMODEL.MODELS_TITLE')} className="dm-stack">
        {doc.models.length === 0 ? <p className="dm-muted">{t('DATAMODEL.NO_MODELS_IN_MODULE')}</p> : null}
        {doc.models.length > 0 ? (
          <div className="dm-wb">
            <ModelList models={listed} selected={current?.label ?? null} onSelect={setSelected} />
            <div className="dm-wb-main">
              {current ? (
                <ModelBlock
                  slug={slug}
                  model={current}
                  relations={relationsOfModel(doc.relations, current.label)}
                  moduleOptions={options}
                  canAssign={assign.canAssign}
                  isAssigning={assign.isRunningFor(current.label)}
                  assignError={assign.errorFor(current.label)}
                  onAssign={(next) => void assign.assign(current.label, next)}
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
      ) : null}
      {tab === 'diagram' ? (
      <DiagramSection
        title={t('DATAMODEL.DIAGRAM_TITLE')}
        markdown={markdown}
        fileName={markdownFileName(slug, 'servicio', moduleKey)}
        erd={{ models: doc.models, neighbors: doc.neighbors, relations: doc.relations }}
        slug={slug}
      />
      ) : null}
      {tab === 'meaning' ? <MeaningSection meaning={doc.meaning} /> : null}
      {tab === 'relations' ? (
        <>
      <section className="cp-card dm-panel" aria-label={t('DATAMODEL.RELATIONS_TITLE')}>
        <h2>{t('DATAMODEL.RELATIONS_TITLE')}</h2>
        <RelationsTable relations={doc.relations} showSource />
        {doc.neighbors.length > 0 ? (
          <>
            <h3>{t('DATAMODEL.NEIGHBORS')}</h3>
            <ModelList
              models={doc.neighbors}
              selected={null}
              onSelect={(label) => {
                const key = neighborModule(label);
                if (key) onOpenModule(key);
              }}
            />
          </>
        ) : null}
      </section>
          <SignalEdges edges={doc.edges} title={t('DATAMODEL.SIGNALS_TITLE')} />
        </>
      ) : null}
    </section>
  );
}
