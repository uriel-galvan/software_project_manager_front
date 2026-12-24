/** DUMB — el resumen por módulo (incluido «sin módulo»). Cada cifra es suya: no hay total mezclado. */
import { useTranslation } from 'react-i18next';
import type { ModuleRow } from '@/types/datamodel';

interface ModuleSummaryTableProps {
  rows: readonly ModuleRow[];
  onOpenModule: (moduleKey: string) => void;
}

export function ModuleSummaryTable({ rows, onOpenModule }: ModuleSummaryTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card dm-panel" aria-label={t('DATAMODEL.MODULES')}>
      <h2>{t('DATAMODEL.MODULES')}</h2>
      {rows.length === 0 ? (
        <p className="dm-muted">{t('DATAMODEL.NO_MODULES')}</p>
      ) : (
        <div className="dm-scroll">
          <table className="dm-table">
            <thead>
              <tr>
                <th scope="col">{t('DATAMODEL.MODULE')}</th>
                <th scope="col" className="cp-num">{t('DATAMODEL.MODELS')}</th>
                <th scope="col" className="cp-num">{t('DATAMODEL.OUTGOING')}</th>
                <th scope="col" className="cp-num">{t('DATAMODEL.INCOMING')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const key = row.module?.key;
                return (
                  <tr key={key ?? '__none__'}>
                    <td>
                      {row.module && key ? (
                        <button type="button" className="dm-link" onClick={() => onOpenModule(key)}>
                          {row.module.name}
                        </button>
                      ) : (
                        <em>{t('DATAMODEL.NO_MODULE')}</em>
                      )}
                    </td>
                    <td className="cp-num">{row.models}</td>
                    <td className="cp-num">{row.outgoing}</td>
                    <td className="cp-num">{row.incoming}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
