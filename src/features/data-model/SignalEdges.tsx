/** DUMB — las aristas entre módulos, una sección por señal. Las señales no se suman en un solo número. */
import { useTranslation } from 'react-i18next';
import type { ModuleEdge } from '@/types/datamodel';
import { SIGNALS, edgesBySignal } from '@/utils/datamodelSignals';
import { NodeText } from './NodeText';

interface SignalEdgesProps {
  edges: readonly ModuleEdge[];
  /** Título de la sección (el nivel global y el módulo lo dicen distinto). */
  title: string;
}

export function SignalEdges({ edges, title }: SignalEdgesProps): React.ReactElement {
  const { t } = useTranslation();
  const grouped = edgesBySignal(edges);
  return (
    <section className="cp-card dm-panel" aria-label={title}>
      <h2>{title}</h2>
      <p className="dm-muted">{t('DATAMODEL.SIGNALS_NOTE')}</p>
      <div className="dm-signals">
        {SIGNALS.map((signal) => (
          <div key={signal} className={`dm-signal dm-signal--${signal}`}>
            <h3>{t(`DATAMODEL.SIGNAL.${signal}.TITLE`)}</h3>
            <p className="dm-muted">{t(`DATAMODEL.SIGNAL.${signal}.HELP`)}</p>
            {grouped[signal].length === 0 ? (
              <p className="dm-muted">{t('DATAMODEL.SIGNAL_EMPTY')}</p>
            ) : (
              <div className="dm-scroll">
                <table className="dm-table">
                  <thead>
                    <tr>
                      <th scope="col">{t('DATAMODEL.EDGE_SOURCE')}</th>
                      <th scope="col">{t('DATAMODEL.EDGE_TARGET')}</th>
                      <th scope="col" className="cp-num">{t(`DATAMODEL.SIGNAL.${signal}.COUNT`)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {grouped[signal].map((edge, index) => (
                      <tr key={index}>
                        <td><NodeText node={edge.source} /></td>
                        <td><NodeText node={edge.target} /></td>
                        <td className="cp-num">{edge.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
