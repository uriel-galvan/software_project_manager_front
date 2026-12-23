/** DUMB — una columna de vecinos: cada uno con sus conteos y, desplegados, los `archivo:línea` de ejemplo. */
import { useTranslation } from 'react-i18next';
import type { CodeNeighbour } from '@/types/codegraph';

interface NeighbourListProps {
  title: string;
  emptyText: string;
  neighbours: CodeNeighbour[];
  testId: string;
  onSelectUnit: (unit: string) => void;
}

export function NeighbourList({ title, emptyText, neighbours, testId, onSelectUnit }: NeighbourListProps): React.ReactElement {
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
                {isInCycle ? <span className="cg-chip cg-chip--cycle">{t('CODEGRAPH.NEIGHBOURS.IN_CYCLE')}</span> : null}
              </div>
              {edge.samples.length + edge.relationSamples.length > 0 ? (
                <details>
                  <summary className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.WHERE')}</summary>
                  <ul className="cg-samples cp-code">
                    {[...edge.samples, ...edge.relationSamples].map((sample) => <li key={sample}>{sample}</li>)}
                  </ul>
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
