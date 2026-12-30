/** SMART — la pestaña «Métodos y clases»: filtros por tipo, buscador, la tabla paginada y el detalle del símbolo elegido. */
import { useTranslation } from 'react-i18next';
import type { CodeGraphLevel } from '@/types/codegraph';
import type { ModuleOverview, SymbolKind, SymbolLink } from '@/types/codeModule';
import { SYMBOL_KINDS } from '@/types/codeModule';
import { exactNumber } from '@/utils/format';
import { IndexNotice } from '../IndexNotice';
import { SymbolPanel } from './SymbolPanel';
import { SymbolTable } from './SymbolTable';

export const PAGE_SIZE = 50;

interface SymbolsTabProps {
  slug: string;
  level: CodeGraphLevel;
  unit: string;
  overview: ModuleOverview;
  kind: SymbolKind | null;
  search: string;
  page: number;
  selected: [string, string] | null;
  onKind: (kind: SymbolKind | null) => void;
  onSearch: (value: string) => void;
  onPage: (page: number) => void;
  onOpen: (file: string, qualname: string) => void;
  onOpenLink: (link: SymbolLink) => void;
  onClose: () => void;
}

export function SymbolsTab(props: SymbolsTabProps): React.ReactElement {
  const { t } = useTranslation();
  const { overview, kind, page } = props;
  if (!overview.detail.isAvailable) {
    return <IndexNotice detail={overview.detail} testId="module-no-index" />;
  }
  const { total, rows, offset } = overview.symbols;
  const kindCount = (value: SymbolKind): number => overview.kinds[value] ?? 0;
  const everything = SYMBOL_KINDS.reduce((sum, value) => sum + kindCount(value), 0);
  const chip = (value: SymbolKind | null, label: string, count: number): React.ReactElement => (
    <button key={value ?? 'all'} type="button" className={`cg-switch-option${kind === value ? ' is-active' : ''}`}
      aria-pressed={kind === value} onClick={() => props.onKind(value)} data-testid={`kind-${value ?? 'all'}`}>
      {label} <span className="cg-muted">{exactNumber(count)}</span>
    </button>
  );
  return (
    <div className="cg-symbols-tab">
      <div className="cg-toolbar">
        <div className="cg-switch" role="group" aria-label={t('UX.MOD_FILTER_ARIA')}>
          {chip(null, t('UX.MOD_FILTER_ALL'), everything)}
          {SYMBOL_KINDS.map((value) => chip(value, t(`UX.MOD_KIND_${value}`), kindCount(value)))}
        </div>
        <input type="search" className="cp-input cg-search" value={props.search} aria-label={t('UX.MOD_SEARCH_LABEL')}
          placeholder={t('UX.MOD_SEARCH_PLACEHOLDER')} onChange={(event) => props.onSearch(event.target.value)} />
      </div>
      {props.selected ? (
        <SymbolPanel slug={props.slug} level={props.level} unit={props.unit} file={props.selected[0]}
          qualname={props.selected[1]} onClose={props.onClose} onOpen={props.onOpenLink} />
      ) : null}
      {rows.length === 0 ? <p className="cg-muted">{t('UX.MOD_SYMBOLS_EMPTY')}</p> : (
        <SymbolTable rows={rows} selected={props.selected ? `${props.selected[0]}::${props.selected[1]}` : null} onOpen={props.onOpen} />
      )}
      {total > PAGE_SIZE ? (
        <div className="cg-pager">
          <button type="button" className="cp-btn cp-btn--ghost" disabled={page === 0} onClick={() => props.onPage(page - 1)}>{t('UX.MOD_PAGE_PREV')}</button>
          <span className="cg-muted">{t('UX.MOD_PAGE_INFO', { from: offset + 1, to: offset + rows.length, total })}</span>
          <button type="button" className="cp-btn cp-btn--ghost" disabled={offset + rows.length >= total} onClick={() => props.onPage(page + 1)}>{t('UX.MOD_PAGE_NEXT')}</button>
        </div>
      ) : null}
    </div>
  );
}
