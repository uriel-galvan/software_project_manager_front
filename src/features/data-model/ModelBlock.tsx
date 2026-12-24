/** DUMB — un modelo completo: datos, módulo asignable, campos, restricciones, relaciones y endpoints. */
import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/api/client';
import type { GraphRelation, IncomingRelation, ModelWithFields, ModuleRef } from '@/types/datamodel';
import { foreignKeyFields } from '@/utils/datamodel';
import { AssignModuleControl } from './AssignModuleControl';
import { ConstraintsTable } from './ConstraintsTable';
import { EndpointsList } from './EndpointsList';
import { FieldsTable } from './FieldsTable';
import { IncomingRelations } from './IncomingRelations';
import { RelationsTable } from './RelationsTable';

interface ModelBlockProps {
  model: Pick<ModelWithFields, 'label' | 'table' | 'kind' | 'in_code' | 'module' | 'fields' | 'constraints' | 'endpoints'>;
  /** Relaciones que salen del modelo. */
  relations: readonly GraphRelation[];
  /** Solo el detalle de un modelo trae las entrantes. */
  incoming?: readonly IncomingRelation[];
  description?: string;
  moduleOptions: readonly ModuleRef[];
  canAssign: boolean;
  isAssigning: boolean;
  assignError: ApiError | null;
  onAssign: (moduleKey: string | null) => void;
}

export function ModelBlock(props: ModelBlockProps): React.ReactElement {
  const { t } = useTranslation();
  const { model } = props;
  return (
    <article className="cp-card dm-panel dm-model" aria-label={model.label}>
      <header className="dm-heading">
        <h3 className="cp-code">{model.label}</h3>
        <span className="cp-tag">{t(`DATAMODEL.KIND.${model.kind}`)}</span>
        {model.in_code ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.RETIRED')}</span>}
      </header>
      <p className="dm-muted">
        {t('DATAMODEL.TABLE')}: <span className="cp-code">{model.table ?? t('DATAMODEL.NO_TABLE')}</span>
        {' · '}
        {t('DATAMODEL.MODULE')}: {model.module ? model.module.name : <em>{t('DATAMODEL.NO_MODULE')}</em>}
      </p>
      {props.description ? <p>{props.description}</p> : null}
      <AssignModuleControl
        key={model.module?.key ?? ''}
        label={model.label}
        current={model.module}
        options={props.moduleOptions}
        canAssign={props.canAssign}
        isRunning={props.isAssigning}
        error={props.assignError}
        onAssign={props.onAssign}
      />
      <h4>{t('DATAMODEL.FIELDS')}</h4>
      <FieldsTable fields={model.fields} foreignKeys={foreignKeyFields(props.relations)} />
      <ConstraintsTable constraints={model.constraints} />
      <h4>{t('DATAMODEL.RELATIONS_OUT')}</h4>
      <RelationsTable relations={props.relations} showSource={false} />
      {props.incoming ? (
        <>
          <h4>{t('DATAMODEL.RELATIONS_IN')}</h4>
          <IncomingRelations relations={props.incoming} />
        </>
      ) : null}
      <h4>{t('DATAMODEL.ENDPOINTS')}</h4>
      <EndpointsList endpoints={model.endpoints} />
    </article>
  );
}
