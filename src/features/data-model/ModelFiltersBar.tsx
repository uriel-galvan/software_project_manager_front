/** DUMB — filtros de la lista de modelos: texto, módulo (incluye «sin módulo») y vigencia. */
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModelFilters, ModuleRef } from '@/types/datamodel';
import { UNASSIGNED_FILTER, hasActiveFilters } from '@/utils/datamodel';

interface ModelFiltersBarProps {
  filters: ModelFilters;
  modules: readonly ModuleRef[];
  onChange: (filters: ModelFilters) => void;
  onClear: () => void;
}

type VigencyValue = 'all' | 'active' | 'retired';

const toVigency = (inCode: boolean | null): VigencyValue => (inCode === null ? 'all' : inCode ? 'active' : 'retired');
const fromVigency = (value: string): boolean | null => (value === 'active' ? true : value === 'retired' ? false : null);

export function ModelFiltersBar({ filters, modules, onChange, onClear }: ModelFiltersBarProps): React.ReactElement {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="dm-filters" role="search">
      <label htmlFor={`${id}-q`}>{t('DATAMODEL.FILTER_SEARCH')}</label>
      <input
        id={`${id}-q`}
        className="cp-input"
        type="search"
        value={filters.query}
        placeholder={t('DATAMODEL.FILTER_SEARCH_HINT')}
        onChange={(event) => onChange({ ...filters, query: event.target.value })}
      />
      <label htmlFor={`${id}-module`}>{t('DATAMODEL.MODULE')}</label>
      <select
        id={`${id}-module`}
        className="cp-select"
        value={filters.module}
        onChange={(event) => onChange({ ...filters, module: event.target.value })}
      >
        <option value="">{t('DATAMODEL.FILTER_ALL_MODULES')}</option>
        <option value={UNASSIGNED_FILTER}>{t('DATAMODEL.NO_MODULE')}</option>
        {modules.map((module) => (
          <option key={module.key} value={module.key}>{module.name}</option>
        ))}
      </select>
      <label htmlFor={`${id}-vigency`}>{t('DATAMODEL.FILTER_VIGENCY')}</label>
      <select
        id={`${id}-vigency`}
        className="cp-select"
        value={toVigency(filters.inCode)}
        onChange={(event) => onChange({ ...filters, inCode: fromVigency(event.target.value) })}
      >
        <option value="all">{t('DATAMODEL.VIGENCY_ALL')}</option>
        <option value="active">{t('DATAMODEL.VIGENCY_ACTIVE')}</option>
        <option value="retired">{t('DATAMODEL.VIGENCY_RETIRED')}</option>
      </select>
      {hasActiveFilters(filters) ? (
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClear}>{t('COMMON.CLEAR_FILTERS')}</button>
      ) : null}
    </div>
  );
}
