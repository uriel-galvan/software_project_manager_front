/** DUMB — un modelo completo: datos, módulo asignable, campos, restricciones, relaciones y endpoints. */
import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/api/client';
import type { GraphRelation, IncomingRelation, ModelWithFields, ModuleRef } from '@/types/datamodel';
import { AssignModuleControl } from './AssignModuleControl';
import { ConstraintsTable } from './ConstraintsTable';
import { IncomingRelations } from './IncomingRelations';
import { RealTableCard } from './RealTableCard';
import { RelationsTable } from './RelationsTable';
import { SchemaCard } from './SchemaCard';
import { UsageCard } from './UsageCard';

interface ModelBlockProps {
  slug: string;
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
    <article className="dm-wb-detail" aria-label={model.label}>
      <header className="dm-wb-head">
        <div>
          <h3 className="cp-code">{model.label}</h3>
          {props.description ? <p className="dm-wb-desc">{props.description}</p> : null}
          <p className="dm-muted">
            {t('DATAMODEL.TABLE')} <span className="cp-code">{model.table ?? t('DATAMODEL.NO_TABLE')}</span> · {t(`DATAMODEL.KIND.${model.kind}`)}
            {model.in_code ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.RETIRED')}</span>}
          </p>
        </div>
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
      </header>
      <div className="dm-wb-cols">
        <SchemaCard fields={model.fields} relations={props.relations} />
        <UsageCard endpoints={model.endpoints} />
      </div>
      <RealTableCard slug={props.slug} label={model.label} />
      {model.constraints.length > 0 ? (
        <section className="dm-wb-card"><h3>{t('DATAMODEL.CONSTRAINTS')}</h3><ConstraintsTable constraints={model.constraints} /></section>
      ) : null}
      {props.relations.length > 0 || props.incoming ? (
        <section className="dm-wb-card">
          <h3>{t('DATAMODEL.RELATIONS_OUT')}</h3>
          <RelationsTable relations={props.relations} showSource={false} />
          {props.incoming ? (
            <>
              <h3>{t('DATAMODEL.RELATIONS_IN')}</h3>
              <IncomingRelations relations={props.incoming} />
            </>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
