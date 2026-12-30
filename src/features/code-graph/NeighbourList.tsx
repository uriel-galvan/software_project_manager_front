/** DUMB — una columna de vecinos: cada uno con sus conteos y, desplegados, sus `archivo:línea`. */
import { useTranslation } from 'react-i18next';
import { HIDDEN_KINDS, type CodeNeighbour } from '@/types/codegraph';
import { SampleList } from './SampleList';

interface NeighbourListProps {
  title: string;
  emptyText: string;
  neighbours: CodeNeighbour[];
  testId: string;
  /** El módulo elegido: con él y cada vecino se sabe el origen y el destino de la dependencia. */
  selected: string;
  direction: 'incoming' | 'outgoing';
  onSelectUnit: (unit: string) => void;
  onOpenEdge?: (source: string, target: string) => void;
}

function samplesOf(edge: CodeNeighbour['edge']): string[] {
  return [...edge.samples, ...edge.relationSamples, ...edge.migrationSamples, ...edge.hiddenSamples];
}

export function NeighbourList({
  title, emptyText, neighbours, testId, selected, direction, onSelectUnit, onOpenEdge,
}: NeighbourListProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="cg-column" data-testid={testId}>
      <h3>{title}</h3>
      {neighbours.length === 0 ? (
        <p className="cg-muted">{emptyText}</p>
      ) : (
        <ul className="cg-list">
          {neighbours.map(({ unit, edge, isInCycle }) => (
            <li key={unit} className={`cg-neighbour${isInCycle ? ' cg-neighbour--cycle' : ''}`}>
              <div className="cg-neighbour-head">
                <button type="button" className="cg-link cp-code" onClick={() => onSelectUnit(unit)}>
                  {unit}
                </button>
                {edge.imports > 0 ? (
                  <span className="cg-chip">{t('CODEGRAPH.NEIGHBOURS.IMPORTS', { count: edge.imports })}</span>
                ) : null}
                {edge.deferred > 0 ? (
                  <span className="cg-chip">{t('CODEGRAPH.NEIGHBOURS.DEFERRED', { count: edge.deferred })}</span>
                ) : null}
                {edge.relations > 0 ? (
                  <span className="cg-chip cg-chip--relations">
                    {t('CODEGRAPH.NEIGHBOURS.RELATIONS', { count: edge.relations })}
                  </span>
                ) : null}
                {edge.migrations ? (
                  <span className="cg-chip cg-chip--migrations">
                    {t('CODEGRAPH.NEIGHBOURS.MIGRATIONS', { count: edge.migrations })}
                  </span>
                ) : null}
                {HIDDEN_KINDS.filter((kind) => edge.hidden?.[kind]).map((kind) => (
                  <span key={kind} className="cg-chip cg-chip--hidden" title={t('CODEGRAPH.NEIGHBOURS.HIDDEN_HELP')}>
                    {t('CODEGRAPH.NEIGHBOURS.HIDDEN', { kind: t(`CODEGRAPH.HIDDEN.${kind}`), count: edge.hidden?.[kind] })}
                  </span>
                ))}
                {isInCycle ? <span className="cg-chip cg-chip--cycle">{t('CODEGRAPH.NEIGHBOURS.IN_CYCLE')}</span> : null}
                {onOpenEdge ? (
                  <button type="button" className="cg-link" data-testid="neighbour-detail"
                    aria-label={t('UX.EXPLORER_NEIGHBOUR_DETAIL_ARIA', {
                      source: direction === 'incoming' ? unit : selected, target: direction === 'incoming' ? selected : unit })}
                    onClick={() => (direction === 'incoming' ? onOpenEdge(unit, selected) : onOpenEdge(selected, unit))}>
                    {t('UX.EXPLORER_NEIGHBOUR_DETAIL')}
                  </button>
                ) : null}
              </div>
              {samplesOf(edge).length > 0 ? (
                <details>
                  <summary className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.WHERE')}</summary>
                  <SampleList samples={samplesOf(edge)} omitted={edge.samplesOmitted} />
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
