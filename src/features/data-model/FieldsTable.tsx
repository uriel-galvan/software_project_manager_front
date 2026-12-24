/** DUMB — los campos de un modelo, construidos desde el JSON (no del markdown). */
import { useTranslation } from 'react-i18next';
import type { ModelField } from '@/types/datamodel';
import { fieldFlags } from '@/utils/datamodel';

interface FieldsTableProps {
  fields: readonly ModelField[];
  /** Nombres de campo que son clave foránea. */
  foreignKeys: ReadonlySet<string>;
}

export function FieldsTable({ fields, foreignKeys }: FieldsTableProps): React.ReactElement {
  const { t } = useTranslation();
  if (fields.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_FIELDS')}</p>;
  return (
    <div className="dm-scroll">
      <table className="dm-table">
        <thead>
          <tr>
            <th scope="col">{t('DATAMODEL.FIELD')}</th>
            <th scope="col">{t('DATAMODEL.COLUMN')}</th>
            <th scope="col">{t('DATAMODEL.TYPE')}</th>
            <th scope="col">{t('DATAMODEL.KEYS')}</th>
            <th scope="col">{t('DATAMODEL.NULLABLE')}</th>
            <th scope="col">{t('DATAMODEL.DEFAULT')}</th>
            <th scope="col">{t('DATAMODEL.DESCRIPTION')}</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.name}>
              <td className="cp-code">{field.name}</td>
              <td className="cp-code">{field.db_column ?? '—'}</td>
              <td className="cp-code">{field.type}</td>
              <td>
                {fieldFlags(field, foreignKeys).map((flag) => (
                  <span key={flag} className="cp-tag dm-flag">{t(`DATAMODEL.FLAG.${flag}`)}</span>
                ))}
              </td>
              <td>{field.null ? t('DATAMODEL.YES') : t('DATAMODEL.NO')}</td>
              <td className="cp-code">{field.default ?? '—'}</td>
              <td>{field.help || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
