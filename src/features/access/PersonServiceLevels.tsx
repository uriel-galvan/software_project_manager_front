/** DUMB — el nivel de una persona en cada servicio: sin acceso, lectura, escritura o administrar. */
import { useTranslation } from 'react-i18next';
import type { ServiceSummary } from '@/types/api';
import { isLevelChoice, LEVEL_CHOICES, type LevelChoice, type LevelChoices } from './personLevels';

interface PersonServiceLevelsProps {
  services: ServiceSummary[];
  choices: LevelChoices;
  onChange: (slug: string, choice: LevelChoice) => void;
  /** Oculta la explicación de los niveles cuando la pantalla ya la muestra aparte. */
  hideHint?: boolean;
}

export function PersonServiceLevels({
  services,
  choices,
  onChange,
  hideHint = false,
}: PersonServiceLevelsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
      <legend style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{t('ACCESS.SERVICES')}</legend>
      {hideHint ? null : <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{t('ACCESS.SERVICES_HINT')}</span>}
      <div style={{ maxHeight: 280, overflowY: 'auto', display: 'grid', gap: 'var(--cp-sp-2)' }}>
        {services.map((service) => {
          const name = service.reg_name || service.reg_slug;
          return (
            <div
              key={service.reg_slug}
              style={{ display: 'flex', gap: 'var(--cp-sp-3)', fontSize: 12, alignItems: 'center' }}
            >
              <span style={{ flex: 1, minWidth: 0 }}>
                <span>{name}</span>{' '}
                <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                  {service.reg_slug}
                </span>
              </span>
              <select
                className="cp-select"
                aria-label={t('ACCESS.LEVEL_OF', { service: name })}
                value={choices[service.reg_slug] ?? 'none'}
                onChange={(event) => {
                  if (isLevelChoice(event.target.value)) onChange(service.reg_slug, event.target.value);
                }}
              >
                {LEVEL_CHOICES.map((choice) => (
                  <option key={choice} value={choice}>
                    {t(`ACCESS.LEVEL.${choice}`)}
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
