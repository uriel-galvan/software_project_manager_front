/** DUMB — resumen oscuro de un par de módulos: si se necesitan entre sí, el peso de cada sentido y lo más barato de cortar. */
import { useTranslation } from 'react-i18next';
import { countTotal } from '@/utils/codeGraph';
import { exactNumber } from '@/utils/format';
import type { PairSummary } from '../matrixModel';

interface MatrixPairCardProps {
  pair: PairSummary;
  onOpenEdge: (source: string, target: string) => void;
  onClose: () => void;
}

export function MatrixPairCard({ pair, onOpenEdge, onClose }: MatrixPairCardProps): React.ReactElement {
  const { t } = useTranslation();
  const { cut } = pair;
  const edge = cut.edge;
  return (
    <section className="mx-pair" aria-label={`${pair.a} / ${pair.b}`} data-testid="matrix-pair">
      <div className="mx-pair-main">
        <h3 className="cp-code">{pair.a} {pair.isMutual ? '⇄' : '→'} {pair.b}</h3>
        <p>
          {pair.isMutual
            ? t('UX.EXPLORER_MATRIX_PAIR_MUTUAL', { cut: `${cut.source} → ${cut.target}` })
            : t('UX.EXPLORER_MATRIX_PAIR_ONE_WAY', { from: cut.source, to: cut.target })}
        </p>
        <small>
          {t('UX.EXPLORER_MATRIX_PAIR_BREAKDOWN', {
            imports: edge.imports, relations: edge.relations, migrations: edge.migrations ?? 0, text: countTotal(edge.hidden),
          })}
        </small>
      </div>
      <dl className="mx-pair-nums">
        <div><dt>{t('UX.EXPLORER_MATRIX_PAIR_GO')}</dt><dd>{exactNumber(pair.forward)}</dd></div>
        <div><dt>{t('UX.EXPLORER_MATRIX_PAIR_BACK')}</dt><dd>{exactNumber(pair.backward)}</dd></div>
      </dl>
      <div className="mx-pair-actions">
        <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onOpenEdge(cut.source, cut.target)}>
          {t('UX.EXPLORER_MATRIX_PAIR_OPEN')}
        </button>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('UX.EXPLORER_MATRIX_PAIR_CLOSE')}</button>
      </div>
    </section>
  );
}
