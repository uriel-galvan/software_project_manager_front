/** DUMB — los modelos del servicio agrupados por módulo; «sin módulo» se muestra, no se descarta. */
import { useTranslation } from 'react-i18next';
import type { ModelSummary } from '@/types/datamodel';
import { groupModelsByModule } from '@/utils/datamodel';

interface ModelListProps {
  models: readonly ModelSummary[];
  selected: string | null;
  onSelect: (label: string) => void;
}

export function ModelList({ models, selected, onSelect }: ModelListProps): React.ReactElement {
  const { t } = useTranslation();
  if (models.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_MODELS_MATCH')}</p>;
  return (
    <div className="dm-groups">
      {groupModelsByModule(models).map((group) => (
        <section key={group.module?.key ?? '__none__'} aria-label={group.module?.name ?? t('DATAMODEL.NO_MODULE')}>
          <h3>
            {group.module ? group.module.name : <em>{t('DATAMODEL.NO_MODULE')}</em>}{' '}
            <span className="cp-tag">{group.models.length}</span>
          </h3>
          <div className="dm-scroll">
            <table className="dm-table">
              <thead>
                <tr>
                  <th scope="col">{t('DATAMODEL.MODEL')}</th>
                  <th scope="col">{t('DATAMODEL.TABLE')}</th>
                  <th scope="col">{t('DATAMODEL.KIND_HEADER')}</th>
                  <th scope="col" className="cp-num">{t('DATAMODEL.FIELDS')}</th>
                </tr>
              </thead>
              <tbody>
                {group.models.map((model) => (
                  <tr key={model.label} className={model.label === selected ? 'dm-row--selected' : undefined}>
                    <td>
                      <button
                        type="button"
                        className="dm-link cp-code"
                        aria-pressed={model.label === selected}
                        onClick={() => onSelect(model.label)}
                      >
                        {model.label}
                      </button>
                      {model.in_code ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.RETIRED')}</span>}
                    </td>
                    <td className="cp-code">{model.table ?? '—'}</td>
                    <td>{t(`DATAMODEL.KIND.${model.kind}`)}</td>
                    <td className="cp-num">{model.field_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
