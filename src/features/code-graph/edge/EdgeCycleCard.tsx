/**
 * DUMB — si la dependencia está en un ciclo: la cadena A → B → … → A con el número de imports de cada flecha, el
 * enlace más débil (el primero a revisar para cortarlo) y cada flecha lleva a su detalle. Sin ciclo lo dice en una línea.
 */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { chainLinks, shortName, weakestLink, type ChainLink } from './edgeModel';

interface EdgeCycleCardProps {
  detail: EdgeDetail;
  onOpenEdge: (source: string, target: string) => void;
}

function Pill({ unit, tone }: { unit: string; tone: 'ends' | 'middle' | 'close' }): React.ReactElement {
  return <span className={`cg-chain-pill cg-chain-pill--${tone}`} title={unit}>{shortName(unit)}</span>;
}

interface ArrowProps {
  link: ChainLink;
  isWeakest: boolean;
  onOpenEdge: (source: string, target: string) => void;
}

function Arrow({ link, isWeakest, onOpenEdge }: ArrowProps): React.ReactElement {
  const { t } = useTranslation();
  const count = link.imports === null ? '?' : String(link.imports);
  const classes = `cg-chain-arrow${link.isMain ? ' is-main' : ''}${isWeakest ? ' is-weakest' : ''}`;
  const body = <>— {count} <Icon name="arrow_forward" size={12} /></>;
  if (link.isMain) return <span className={classes}>{body}</span>;
  return (
    <button type="button" className={classes} onClick={() => onOpenEdge(link.source, link.target)}
      title={t('UX.EXPLORER_NEIGHBOUR_DETAIL_ARIA', { source: link.source, target: link.target })}>
      {body}
    </button>
  );
}

export function EdgeCycleCard({ detail, onOpenEdge }: EdgeCycleCardProps): React.ReactElement {
  const { t } = useTranslation();
  const links = chainLinks(detail);
  const isCycle = detail.back.exists;
  const weakest = weakestLink(links);
  const pills = [detail.source, ...links.map((link) => link.target)];
  return (
    <section className={`cg-cycle${isCycle ? ' is-cycle' : ''}`} aria-label={t('UX.EDGE_CHIP_CYCLE')} data-testid="edge-back-path">
      <div className="cg-cycle-text">
        {isCycle ? (
          <>
            <h3><Icon name="sync" size={16} /> {t('UX.EDGE_CHIP_CYCLE')}</h3>
            <p className="cg-muted">{t('UX.EDGE_CYCLE_HELP')}</p>
            {weakest ? (
              <p className="cg-cycle-weak">
                <strong>{t('UX.EDGE_WEAKEST')}</strong>{' '}
                {t('UX.EDGE_WEAKEST_BODY', { source: shortName(weakest.source), target: shortName(weakest.target), count: weakest.imports ?? 0 })}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <h3>{t('UX.EDGE_NO_CYCLE')}</h3>
            <p className="cg-muted">{t('UX.EDGE_BACK_NONE', { source: detail.source, target: detail.target })}</p>
          </>
        )}
      </div>
      <div className="cg-chain" role="group" aria-label={t('UX.EDGE_CHAIN_ARIA')}>
        {pills.map((unit, index) => {
          const link = links[index];
          const isLast = index === pills.length - 1;
          const tone = index <= 1 ? 'ends' : isLast ? 'close' : 'middle';
          return (
            <span key={`${unit}:${index}`} className="cg-chain-step">
              <Pill unit={unit} tone={tone} />
              {link ? <Arrow link={link} isWeakest={weakest === link} onOpenEdge={onOpenEdge} /> : null}
            </span>
          );
        })}
      </div>
    </section>
  );
}
