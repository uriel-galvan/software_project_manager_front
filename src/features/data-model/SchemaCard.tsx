/** DUMB — «Esquema»: una fila por campo con su marca (PK, IDX, FK), tipo, rasgos y, si es llave foránea, a dónde apunta. */
import { useTranslation } from 'react-i18next';
import type { GraphRelation, ModelField } from '@/types/datamodel';
import { fieldFlags } from '@/utils/datamodel';

interface SchemaCardProps {
  fields: readonly ModelField[];
  /** Relaciones que salen del modelo: de ahí salen el destino y el `on_delete` de cada FK. */
  relations: readonly GraphRelation[];
}

const MARK = { PK: 'PK', FK: 'FK', UK: 'UK', INDEX: 'IDX' } as const;

export function SchemaCard({ fields, relations }: SchemaCardProps): React.ReactElement {
  const { t } = useTranslation();
  const byField = new Map(relations.map((relation) => [relation.field, relation]));
  const foreign = new Set(byField.keys());
  return (
    <section className="dm-wb-card" aria-label={t('DATAMODEL.SCHEMA_TITLE', { count: fields.length })}>
      <h3>{t('DATAMODEL.SCHEMA_TITLE', { count: fields.length })}</h3>
      {fields.length === 0 ? <p className="dm-muted">{t('DATAMODEL.NO_FIELDS')}</p> : (
        <ul className="dm-schema">
          {fields.map((field) => {
            const relation = byField.get(field.name);
            const flags = fieldFlags(field, foreign);
            return (
              <li key={field.name} className="dm-schema-row">
                <span className="dm-schema-mark">{flags[0] ? MARK[flags[0]] : ''}</span>
                <span className="dm-schema-name">
                  <span className="cp-code">{field.name}</span>
                  {relation && field.db_column ? <small className="dm-muted">{t('DATAMODEL.COLUMN_IS', { column: field.db_column })}</small> : null}
                  {field.help ? <small className="dm-muted">{field.help}</small> : null}
                </span>
                <span className="dm-schema-type">
                  <span className="dm-muted">{field.base ?? field.type}</span>
                  {relation?.to ? <span className="dm-schema-link cp-code">→ {relation.to}</span> : null}
                  {relation?.on_delete ? <span className="dm-chip">{relation.on_delete}</span> : null}
                  {field.default !== null ? <span className="dm-chip">{t('DATAMODEL.DEFAULT_CHIP', { value: field.default })}</span> : null}
                  {field.null ? <span className="dm-chip">{t('DATAMODEL.NULLABLE_CHIP')}</span> : null}
                  {flags.slice(1).map((flag) => <span key={flag} className="dm-chip">{MARK[flag]}</span>)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
