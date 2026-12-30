/** DUMB — los nombres que más se importan de B: dónde se apoya A en B. */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';

export function EdgeSymbols({ detail }: { detail: EdgeDetail }): React.ReactElement {
  const { t } = useTranslation();
  const max = Math.max(1, ...detail.symbols.map((symbol) => symbol.count));
  const more = detail.symbolsTotal - detail.symbols.length;
  return (
    <section className="cp-card cg-panel" aria-label={t('UX.EDGE_SYMBOLS')} data-testid="edge-symbols">
      <h3>{t('UX.EDGE_SYMBOLS')}</h3>
      {detail.symbols.length === 0 ? (
        <p className="cg-muted">{t('UX.EDGE_SYMBOLS_EMPTY')}</p>
      ) : (
        <ul className="cg-symbols">
          {detail.symbols.map((symbol) => (
            <li key={symbol.name}>
              <span className="cp-code">{symbol.name}</span>
              <span className="cg-bar" aria-hidden="true"><span style={{ width: `${(symbol.count / max) * 100}%` }} /></span>
              <span className="cg-muted">{t('UX.EDGE_SYMBOL_COUNT', { count: symbol.count })}</span>
            </li>
          ))}
        </ul>
      )}
      {more > 0 ? <p className="cg-muted">{t('UX.EDGE_SYMBOLS_MORE', { count: more })}</p> : null}
    </section>
  );
}
