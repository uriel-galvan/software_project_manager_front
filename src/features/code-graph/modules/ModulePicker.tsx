/** DUMB — la lista de módulos del servicio, con buscador: elegir uno abre sus símbolos. */
import { useTranslation } from 'react-i18next';
import type { CodeUnit } from '@/types/codegraph';
import { exactNumber } from '@/utils/format';

interface ModulePickerProps {
  units: readonly CodeUnit[];
  selected: string | null;
  query: string;
  onQuery: (value: string) => void;
  onSelect: (unit: string) => void;
}

export function ModulePicker({ units, selected, query, onQuery, onSelect }: ModulePickerProps): React.ReactElement {
  const { t } = useTranslation();
  const needle = query.trim().toLowerCase();
  const shown = units.filter((unit) => !needle || unit.name.toLowerCase().includes(needle) || unit.label.toLowerCase().includes(needle));
  return (
    <nav className="cp-card cg-panel cg-picker" aria-label={t('UX.MOD_PICKER_ARIA')} data-testid="module-picker">
      <h2>{t('UX.MOD_PICKER_TITLE')} <span className="cg-muted">({units.length})</span></h2>
      <input
        type="search"
        className="cp-input"
        value={query}
        placeholder={t('UX.MOD_PICKER_SEARCH')}
        aria-label={t('UX.MOD_PICKER_SEARCH')}
        onChange={(event) => onQuery(event.target.value)}
      />
      {shown.length === 0 ? (
        <p className="cg-muted">{t('UX.MOD_PICKER_EMPTY')}</p>
      ) : (
        <ul className="cg-picker-list">
          {shown.map((unit) => {
            const code = unit.functions === null || unit.methods === null ? null : unit.functions + unit.methods;
            return (
              <li key={unit.name}>
                <button
                  type="button"
                  className={`cg-picker-item${unit.name === selected ? ' is-selected' : ''}`}
                  aria-current={unit.name === selected ? 'true' : undefined}
                  onClick={() => onSelect(unit.name)}
                >
                  <span className="cp-code">{unit.label}</span>
                  {code !== null ? <span className="cg-muted">{t('UX.MOD_PICKER_CODE', { count: code, n: exactNumber(code) })}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
