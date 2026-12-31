/** DUMB — los pares que se necesitan entre sí, del más fácil al más difícil de separar. */
import { useTranslation } from 'react-i18next';
import { exactNumber } from '@/utils/format';
import type { PairSummary } from '../matrixModel';

interface MatrixPairsListProps {
  pairs: readonly PairSummary[];
  onSelectPair: (source: string, target: string) => void;
}

export function MatrixPairsList({ pairs, onSelectPair }: MatrixPairsListProps): React.ReactElement {
  const { t } = useTranslation();
  if (pairs.length === 0) return <p className="cg-muted" data-testid="matrix-pairs-empty">{t('UX.EXPLORER_MATRIX_PAIRS_EMPTY')}</p>;
  return (
    <ul className="mx-pairs" data-testid="matrix-pairs">
      {pairs.map((pair) => (
        <li key={`${pair.a}~${pair.b}`}>
          <button type="button" className="mx-pairs-item" onClick={() => onSelectPair(pair.a, pair.b)}>
            <span className="cp-code">{pair.a} ⇄ {pair.b}</span>
            <span className="mx-pairs-nums">
              {exactNumber(pair.forward)} · {exactNumber(pair.backward)}
            </span>
            <span className="cg-muted">{t('UX.EXPLORER_MATRIX_PAIRS_CUT', { edge: `${pair.cut.source} → ${pair.cut.target}` })}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
