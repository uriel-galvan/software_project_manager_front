/** DUMB — lo que quedaría entre grupos si se partiera por ellos: del par más pesado al más ligero. */
import { useTranslation } from 'react-i18next';
import type { CommunityBetween } from '@/types/codeCommunities';
import { exactNumber } from '@/utils/format';

interface CommunityBetweenListProps {
  between: CommunityBetween[];
  omitted: number;
  onSelectUnit: (unit: string) => void;
}

export function CommunityBetweenList({ between, omitted, onSelectUnit }: CommunityBetweenListProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.GROUPS.BETWEEN_TITLE')} data-testid="code-groups-between">
      <h2>{t('CODEGRAPH.GROUPS.BETWEEN_TITLE')}</h2>
      <p className="cg-muted">{t('CODEGRAPH.GROUPS.BETWEEN_HELP')}</p>
      {between.length === 0 ? (
        <p className="cg-muted">{t('CODEGRAPH.GROUPS.BETWEEN_NONE')}</p>
      ) : (
        <ul className="cg-list">
          {between.map((pair) => (
            <li key={`${pair.fromGroup}-${pair.toGroup}`} className="cg-neighbour">
              <div className="cg-neighbour-head">
                <strong>{t('CODEGRAPH.GROUPS.PAIR', { from: pair.fromGroup, to: pair.toGroup })}</strong>
                <span className="cg-chip">{t('CODEGRAPH.GROUPS.WEIGHT', { value: exactNumber(pair.weight) })}</span>
                <span className="cg-chip">{t('CODEGRAPH.GROUPS.DEPENDENCIES', { count: pair.dependencies })}</span>
              </div>
              <details>
                <summary className="cg-muted">{t('CODEGRAPH.GROUPS.HEAVIEST')}</summary>
                <ul className="cg-list">
                  {pair.edges.map((edge) => (
                    <li key={`${edge.source}>${edge.target}`}>
                      <button type="button" className="cg-link cp-code" onClick={() => onSelectUnit(edge.source)}>
                        {edge.source}
                      </button>
                      {' → '}
                      <button type="button" className="cg-link cp-code" onClick={() => onSelectUnit(edge.target)}>
                        {edge.target}
                      </button>
                      {' '}
                      <span className="cg-muted">{t('CODEGRAPH.GROUPS.WEIGHT', { value: exactNumber(edge.weight) })}</span>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
      {omitted > 0 ? <p className="cg-muted">{t('CODEGRAPH.GROUPS.BETWEEN_OMITTED', { count: omitted })}</p> : null}
    </section>
  );
}
