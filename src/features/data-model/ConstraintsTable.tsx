/** DUMB — restricciones e índices de un modelo. */
import { useTranslation } from 'react-i18next';
import type { ModelConstraint } from '@/types/datamodel';

export function ConstraintsTable({ constraints }: { constraints: readonly ModelConstraint[] }): React.ReactElement | null {
  const { t } = useTranslation();
  if (constraints.length === 0) return null;
  return (
    <div className="dm-scroll">
      <table className="dm-table">
        <caption className="dm-caption">{t('DATAMODEL.CONSTRAINTS')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('DATAMODEL.CONSTRAINT_KIND')}</th>
            <th scope="col">{t('DATAMODEL.CONSTRAINT_NAME')}</th>
            <th scope="col">{t('DATAMODEL.CONSTRAINT_FIELDS')}</th>
            <th scope="col">{t('DATAMODEL.CONSTRAINT_CONDITION')}</th>
          </tr>
        </thead>
        <tbody>
          {constraints.map((item, index) => (
            <tr key={index}>
              <td>{t(`DATAMODEL.CONSTRAINT.${item.kind}`)}</td>
              <td className="cp-code">{item.name || '—'}</td>
              <td className="cp-code">{item.fields.join(', ')}</td>
              <td className="cp-code">{item.condition || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
