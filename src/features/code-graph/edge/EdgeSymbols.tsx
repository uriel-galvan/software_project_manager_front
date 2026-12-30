/** DUMB — «Qué se importa»: los nombres que A toma de B con sus usos; elegir uno filtra «Dónde se usa». */
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { totalUses } from './edgeModel';

interface EdgeSymbolsProps {
  detail: EdgeDetail;
  selected: string | null;
  onSelect: (name: string | null) => void;
}

interface ItemProps {
  label: string;
  count: number;
  isSelected: boolean;
  isMono: boolean;
  onClick: () => void;
}

function Item({ label, count, isSelected, isMono, onClick }: ItemProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <li>
      <button type="button" className={`cg-sym${isSelected ? ' is-selected' : ''}`} aria-pressed={isSelected} onClick={onClick}>
        <span className="cg-sym-row">
          <span className={isMono ? 'cp-code cg-sym-name' : 'cg-sym-name'}>{label}</span>
          <strong>{t('UX.EDGE_USES', { count })}</strong>
        </span>
      </button>
    </li>
  );
}

export function EdgeSymbols({ detail, selected, onSelect }: EdgeSymbolsProps): React.ReactElement {
  const { t } = useTranslation();
  const more = detail.symbolsTotal - detail.symbols.length;
  return (
    <section className="cg-esymbols" aria-label={t('UX.EDGE_WHAT')} data-testid="edge-symbols">
      <h3>{t('UX.EDGE_WHAT')}</h3>
      {detail.symbols.length === 0 ? (
        <p className="cg-muted">{t('UX.EDGE_SYMBOLS_EMPTY')}</p>
      ) : (
        <ul className="cg-sym-list">
          <Item label={t('UX.EDGE_ALL')} count={totalUses(detail.symbols)} isSelected={selected === null} isMono={false}
            onClick={() => onSelect(null)} />
          {detail.symbols.map((symbol) => (
            <Item key={symbol.name} label={symbol.name} count={symbol.count}
              isSelected={selected === symbol.name} isMono onClick={() => onSelect(selected === symbol.name ? null : symbol.name)} />
          ))}
        </ul>
      )}
      {more > 0 ? <p className="cg-muted">{t('UX.EDGE_SYMBOLS_MORE', { count: more })}</p> : null}
    </section>
  );
}
