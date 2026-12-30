/** DUMB — las señales de una dependencia como chips: ciclo, FK, migraciones y usos por texto (SQL, urls…). */
import { useTranslation } from 'react-i18next';
import type { CodeEdge } from '@/types/codegraph';
import { hiddenSignals } from './neighbourModel';

interface NeighbourSignalsProps {
  edge: CodeEdge;
  isInCycle: boolean;
  /** Los imports escritos dentro de funciones: en la tabla tienen su propia columna. */
  withDeferred?: boolean;
}

export function NeighbourSignals({ edge, isInCycle, withDeferred = false }: NeighbourSignalsProps): React.ReactElement | null {
  const { t } = useTranslation();
  const hidden = hiddenSignals(edge);
  const isEmpty = !isInCycle && edge.relations === 0 && !edge.migrations && hidden.length === 0 && !(withDeferred && edge.deferred > 0);
  if (isEmpty) return null;
  return (
    <span className="cg-signals">
      {withDeferred && edge.deferred > 0 ? <span className="cg-chip">{t('CODEGRAPH.NEIGHBOURS.DEFERRED', { count: edge.deferred })}</span> : null}
      {edge.relations > 0 ? <span className="cg-chip cg-chip--relations">{t('CODEGRAPH.NEIGHBOURS.RELATIONS', { count: edge.relations })}</span> : null}
      {edge.migrations ? <span className="cg-chip cg-chip--migrations">{t('CODEGRAPH.NEIGHBOURS.MIGRATIONS', { count: edge.migrations })}</span> : null}
      {hidden.map(({ kind, count }) => (
        <span key={kind} className="cg-chip cg-chip--hidden" title={t('CODEGRAPH.NEIGHBOURS.HIDDEN_HELP')}>
          {t('CODEGRAPH.NEIGHBOURS.HIDDEN', { kind: t(`CODEGRAPH.HIDDEN.${kind}`), count })}
        </span>
      ))}
      {isInCycle ? <span className="cg-chip cg-chip--cycle">{t('CODEGRAPH.NEIGHBOURS.IN_CYCLE')}</span> : null}
    </span>
  );
}
