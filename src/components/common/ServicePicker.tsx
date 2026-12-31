import { useTranslation } from 'react-i18next';
import { useHubLoading, useServices } from '@/stores/hubSelectors';

export function ServicePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (slug: string) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const isLoading = useHubLoading();
  const services = useServices();
  return (
    <label className="hub-service-picker">
      <span>{t('UX.SERVICE')}</span>
      <select
        className="cp-select"
        aria-label={t('UX.SERVICE')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={isLoading && services.length === 0}
      >
        <option value="">{t('UX.CHOOSE_SERVICE')}</option>
        {services.map((service) => (
          <option key={service.reg_slug} value={service.reg_slug}>
            {service.reg_name || service.reg_slug}
          </option>
        ))}
      </select>
    </label>
  );
}
