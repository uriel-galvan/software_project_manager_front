import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { HealthStatus, ServiceFilters } from '@/types/ui';

const HEALTH_OPTIONS: readonly { value: HealthStatus; labelKey: string }[] = [
  { value: 'ok', labelKey: 'HEALTH.OK' },
  { value: 'incomplete', labelKey: 'HEALTH.INCOMPLETE' },
  { value: 'no_reporting', labelKey: 'HEALTH.NO_REPORTING' },
  { value: 'no_data', labelKey: 'HEALTH.NO_DATA' },
];

interface ServicesFiltersProps {
  filters: ServiceFilters;
  teams: string[];
  onChange: (filters: ServiceFilters) => void;
}

export function ServicesFilters({
  filters,
  teams,
  onChange,
}: ServicesFiltersProps): React.ReactElement {
  const { t } = useTranslation();

  return (
    <div className="hub-catalog-filters">
      <label className="hub-catalog-search">
        <Icon name="search" size={18} color="var(--cp-text-secondary)" />
        <input
          className="cp-input"
          type="search"
          value={filters.query}
          placeholder={t('SERVICES.FILTER_NAME')}
          aria-label={t('SERVICES.FILTER_NAME')}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
        />
      </label>
      <label className="hub-catalog-select">
        <span>{t('SERVICES.FILTER_TEAM_LABEL')}</span>
      <select
        className="cp-select"
        value={filters.team}
        onChange={(event) => onChange({ ...filters, team: event.target.value })}
      >
        <option value="">{t('SERVICES.ALL_TEAMS')}</option>
        {teams.map((team) => (
          <option key={team} value={team}>
            {team}
          </option>
        ))}
      </select>
      </label>
      <label className="hub-catalog-select">
        <span>{t('SERVICES.FILTER_HEALTH_LABEL')}</span>
      <select
        className="cp-select"
        value={filters.health}
        onChange={(event) =>
          onChange({ ...filters, health: event.target.value as HealthStatus | '' })
        }
      >
        <option value="">{t('SERVICES.ALL_HEALTH')}</option>
        {HEALTH_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {t(option.labelKey)}
          </option>
        ))}
      </select>
      </label>
    </div>
  );
}
