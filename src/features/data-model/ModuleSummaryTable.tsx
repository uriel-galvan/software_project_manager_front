/** DUMB — el resumen por módulo (incluido «sin módulo»). Al apretar una fila se despliega lo que hay en el módulo. */
import { useTranslation } from 'react-i18next';
import type { ModelSummary, ModuleRow } from '@/types/datamodel';

interface ModuleSummaryTableProps {
  rows: readonly ModuleRow[];
  /** Los modelos del servicio: de ahí sale lo que se despliega. Vacío en la vista del mapa. */
  models?: readonly ModelSummary[];
  /** Módulo desplegado (controlado por quien lo muestra, para que sus pantallas internas lo cambien). */
  openKey: string | null;
  onToggle: (moduleKey: string | null) => void;
  /** El contenido de un módulo, dibujado aquí mismo: apretar una fila no cambia de pantalla. */
  renderModule: (moduleKey: string) => React.ReactNode;
}

export function ModuleSummaryTable({ rows, models = [], openKey, onToggle, renderModule }: ModuleSummaryTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card dm-panel" aria-label={t('DATAMODEL.MODULES')}>
      <h2>{t('DATAMODEL.MODULES')}</h2>
      {rows.length === 0 ? (
        <p className="dm-muted">{t('DATAMODEL.NO_MODULES')}</p>
      ) : (
        <div className="dm-modlist">
          <div className="dm-modrow dm-modrow--head">
            <span>{t('DATAMODEL.MODULE')}</span>
            <span className="cp-num">{t('DATAMODEL.MODELS')}</span>
            <span className="cp-num">{t('DATAMODEL.OUTGOING')}</span>
            <span className="cp-num">{t('DATAMODEL.INCOMING')}</span>
          </div>
          {rows.map((row) => {
            const key = row.module?.key ?? '__none__';
            const isOpen = openKey === key;
            const inside = models.filter((model) => (model.module?.key ?? '__none__') === key);
            return (
              <div key={key}>
                <button type="button" className="dm-modrow" aria-expanded={isOpen}
                  onClick={() => onToggle(isOpen ? null : key)}>
                  <span className="dm-modname">
                    <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>{' '}
                    {row.module ? row.module.name : <em>{t('DATAMODEL.NO_MODULE')}</em>}
                  </span>
                  <span className="cp-num"><strong>{row.models}</strong></span>
                  <span className={`cp-num${row.outgoing === 0 ? ' dm-modzero' : ''}`}>{row.outgoing}</span>
                  <span className={`cp-num${row.incoming === 0 ? ' dm-modzero' : ''}`}>{row.incoming}</span>
                </button>
                {isOpen ? (
                  <div className="dm-modopen">
                    {row.module ? renderModule(row.module.key) : (
                      <ul>
                        {inside.map((model) => (
                          <li key={model.label}>
                            <span className="cp-code">{model.label}</span>
                            <span className="dm-muted">
                              {t('DATAMODEL.FIELD_COUNT', { count: model.field_count })} · <span className="cp-code">{model.table ?? '—'}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
