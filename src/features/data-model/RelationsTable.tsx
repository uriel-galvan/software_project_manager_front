/** DUMB — relaciones salientes de un módulo o modelo: locales, externas y sin resolver se distinguen por etiqueta. */
import { useTranslation } from 'react-i18next';
import type { GraphRelation } from '@/types/datamodel';
import { relationBucket, sortRelations } from '@/utils/datamodelSignals';

interface RelationsTableProps {
  relations: readonly GraphRelation[];
  /** Mostrar la columna «Origen» (en un solo modelo no hace falta). */
  showSource: boolean;
}

export function RelationsTable({ relations, showSource }: RelationsTableProps): React.ReactElement {
  const { t } = useTranslation();
  if (relations.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_RELATIONS')}</p>;
  return (
    <div className="dm-scroll">
      <table className="dm-table">
        <thead>
          <tr>
            {showSource ? <th scope="col">{t('DATAMODEL.EDGE_SOURCE')}</th> : null}
            <th scope="col">{t('DATAMODEL.FIELD')}</th>
            <th scope="col">{t('DATAMODEL.RELATION_KIND')}</th>
            <th scope="col">{t('DATAMODEL.RELATION_TARGET')}</th>
            <th scope="col">{t('DATAMODEL.RELATION_SCOPE')}</th>
            <th scope="col">{t('DATAMODEL.ON_DELETE')}</th>
          </tr>
        </thead>
        <tbody>
          {sortRelations(relations).map((relation, index) => {
            const bucket = relationBucket(relation);
            return (
              <tr key={`${relation.source}.${relation.field}.${index}`}>
                {showSource ? <td className="cp-code">{relation.source}</td> : null}
                <td className="cp-code">{relation.field}</td>
                <td>{t(`DATAMODEL.REL_KIND.${relation.kind}`)}</td>
                <td className="cp-code">{relation.target ?? relation.to ?? t('DATAMODEL.UNKNOWN_TARGET')}</td>
                <td><span className={`cp-tag dm-scope dm-scope--${bucket}`}>{t(`DATAMODEL.SCOPE.${bucket}`)}</span></td>
                <td className="cp-code">{relation.on_delete ?? '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
