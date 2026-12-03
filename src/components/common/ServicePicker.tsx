import { useTranslation } from 'react-i18next';
import { useHub } from '@/features/shell/HubContext';

export function ServicePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (slug: string) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  return (
    <label className="hub-service-picker">
      <span>{t('UX.SERVICE')}</span>
      <select
        className="cp-select"
        aria-label={t('UX.SERVICE')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={hub.isLoading && hub.services.length === 0}
      >
        <option value="">{t('UX.CHOOSE_SERVICE')}</option>
        {hub.services.map((service) => (
          <option key={service.reg_slug} value={service.reg_slug}>
            {service.reg_name || service.reg_slug}
          </option>
        ))}
      </select>
    </label>
  );
}
