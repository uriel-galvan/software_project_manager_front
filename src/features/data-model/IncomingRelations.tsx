/** DUMB — relaciones entrantes (otros modelos que apuntan a este). */
import { useTranslation } from 'react-i18next';
import type { IncomingRelation } from '@/types/datamodel';

export function IncomingRelations({ relations }: { relations: readonly IncomingRelation[] }): React.ReactElement {
  const { t } = useTranslation();
  if (relations.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_RELATIONS')}</p>;
  return (
    <div className="dm-scroll">
      <table className="dm-table">
        <thead>
          <tr>
            <th scope="col">{t('DATAMODEL.EDGE_SOURCE')}</th>
            <th scope="col">{t('DATAMODEL.FIELD')}</th>
            <th scope="col">{t('DATAMODEL.RELATION_KIND')}</th>
            <th scope="col">{t('DATAMODEL.ON_DELETE')}</th>
            <th scope="col">{t('DATAMODEL.RELATED_NAME')}</th>
          </tr>
        </thead>
        <tbody>
          {relations.map((relation, index) => (
            <tr key={`${relation.source}.${relation.field}.${index}`}>
              <td className="cp-code">{relation.source}</td>
              <td className="cp-code">{relation.field}</td>
              <td>{t(`DATAMODEL.REL_KIND.${relation.kind}`)}</td>
              <td className="cp-code">{relation.on_delete ?? '—'}</td>
              <td className="cp-code">{relation.related_name ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
