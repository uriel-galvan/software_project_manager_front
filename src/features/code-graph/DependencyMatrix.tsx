/**
 * SMART (liviano) — matriz módulo × módulo: la fila depende de la columna. Mapa de calor por peso de corte, ciclos marcados,
 * total por fila, orden por nombre o por peso, y resumen de un par al tocar una celda. Estado (orden, vista, par) en la URL.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeEdge, CodeUnit } from '@/types/codegraph';
import { buildMatrix, mutualPairs, pairSummary, type MatrixMode, type MatrixOrder } from './matrixModel';
import { MatrixPairCard } from './matrix/MatrixPairCard';
import { MatrixPairsList } from './matrix/MatrixPairsList';
import { MatrixTable } from './matrix/MatrixTable';
import { exactNumber } from '@/utils/format';
import './matrix/matrix.css';

interface DependencyMatrixProps {
  units: CodeUnit[];
  edges: CodeEdge[];
  cycles: string[][];
  selected: string | null;
  isOnlyConnected: boolean;
  order: MatrixOrder;
  mode: MatrixMode;
  pair: readonly [string, string] | null;
  onSelectUnit: (unit: string) => void;
  onToggleOnlyConnected: (value: boolean) => void;
  onOrder: (order: MatrixOrder) => void;
  onMode: (mode: MatrixMode) => void;
  onPair: (pair: readonly [string, string] | null) => void;
  onOpenEdge: (source: string, target: string) => void;
}

export function DependencyMatrix(props: DependencyMatrixProps): React.ReactElement {
  const { t } = useTranslation();
  const model = useMemo(() => buildMatrix(props.units, props.edges, props.cycles, props.order), [props.units, props.edges, props.cycles, props.order]);
  const pairs = useMemo(() => mutualPairs(model), [model]);
  const summary = props.pair ? pairSummary(model, props.pair[0], props.pair[1]) : null;
  const choose = (source: string, target: string): void => props.onPair([source, target]);

  return (
    <section className="cp-card cg-panel mx-panel" aria-label={t('CODEGRAPH.MATRIX.TITLE')}>
      <div className="cg-heading">
        <div>
          <h2>{t('CODEGRAPH.MATRIX.TITLE')}</h2>
          <p className="cg-muted">{t('UX.EXPLORER_MATRIX_SUBTITLE')}</p>
        </div>
        <div className="mx-controls">
          <div className="mx-seg" role="group" aria-label={t('UX.EXPLORER_MATRIX_MODE')}>
            <button type="button" aria-pressed={props.mode === 'grid'} onClick={() => props.onMode('grid')}>{t('UX.EXPLORER_MATRIX_MODE_GRID')}</button>
            <button type="button" aria-pressed={props.mode === 'pairs'} onClick={() => props.onMode('pairs')}>
              {t('UX.EXPLORER_MATRIX_MODE_PAIRS', { total: pairs.length })}
            </button>
          </div>
          {props.mode === 'grid' ? (
            <div className="mx-seg" role="group" aria-label={t('UX.EXPLORER_MATRIX_ORDER')}>
              <button type="button" aria-pressed={props.order === 'name'} onClick={() => props.onOrder('name')}>{t('UX.EXPLORER_MATRIX_ORDER_NAME')}</button>
              <button type="button" aria-pressed={props.order === 'weight'} onClick={() => props.onOrder('weight')}>{t('UX.EXPLORER_MATRIX_ORDER_WEIGHT')}</button>
            </div>
          ) : null}
          <label className="mx-check">
            <input type="checkbox" checked={props.isOnlyConnected} onChange={(event) => props.onToggleOnlyConnected(event.target.checked)} />
            {t('CODEGRAPH.MATRIX.ONLY_CONNECTED')}
          </label>
        </div>
      </div>

      <ul className="mx-legend">
        <li>
          {t('UX.EXPLORER_MATRIX_LEGEND_WEIGHT')} {exactNumber(model.min)}
          <span className="mx-ramp" aria-hidden="true" />
          {exactNumber(model.max)}
        </li>
        <li><span className="mx-flag" aria-hidden="true" />{t('UX.EXPLORER_MATRIX_LEGEND_CYCLE')}</li>
        <li><span className="mx-soft" aria-hidden="true" />{t('CODEGRAPH.MATRIX.LEGEND_DEFERRED')}</li>
      </ul>

      {summary
        ? <MatrixPairCard pair={summary} onOpenEdge={props.onOpenEdge} onClose={() => props.onPair(null)} />
        : <p className="cg-muted mx-hint">{t('UX.EXPLORER_MATRIX_HINT')}</p>}

      {props.mode === 'grid'
        ? <MatrixTable model={model} selected={props.selected} pair={props.pair} onSelectUnit={props.onSelectUnit} onSelectPair={choose} />
        : <MatrixPairsList pairs={pairs} onSelectPair={choose} />}
    </section>
  );
}
