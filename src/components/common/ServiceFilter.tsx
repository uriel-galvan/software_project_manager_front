import { useId } from 'react';
import { useTranslation } from 'react-i18next';

interface ServiceFilterProps {
  services: readonly { slug: string; name: string }[];
  value: string;
  onChange: (service: string) => void;
}

export function ServiceFilter({ services, value, onChange }: ServiceFilterProps): React.ReactElement {
  const { t } = useTranslation();
  const id = useId();
  return (
    <div className="guide-field">
      <label htmlFor={id}>{t('GUIDES.SERVICE_FILTER')}</label>
      <select id={id} className="cp-select" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{t('GUIDES.ALL_SERVICES')}</option>
        {services.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
      </select>
    </div>
  );
}
