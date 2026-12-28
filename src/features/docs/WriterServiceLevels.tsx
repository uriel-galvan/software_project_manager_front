/** DUMB — el nivel de acceso de un escritor del MCP en cada servicio: ninguno, solo lectura o lectura y escritura. */
import { useTranslation } from 'react-i18next';
import type { McpWriter, ServiceSummary } from '@/types/api';

export type WriterLevel = 'none' | 'read' | 'write';
export type WriterLevels = Record<string, WriterLevel>;

const LEVELS: readonly WriterLevel[] = ['none', 'read', 'write'];

/** Los niveles con los que arranca el formulario: los del escritor, o todo en «ninguno» en un alta. */
export function levelsOf(writer: McpWriter | undefined): WriterLevels {
  const levels: WriterLevels = {};
  writer?.read_services.forEach((slug) => {
    levels[slug] = 'read';
  });
  writer?.services.forEach((slug) => {
    levels[slug] = 'write';
  });
  return levels;
}

/** Lo que se manda al hub: los servicios de escritura y los de solo lectura, por separado. */
export function splitLevels(levels: WriterLevels): { services: string[]; read_services: string[] } {
  const slugsAt = (level: WriterLevel): string[] =>
    Object.entries(levels)
      .filter(([, value]) => value === level)
      .map(([slug]) => slug)
      .sort();
  return { services: slugsAt('write'), read_services: slugsAt('read') };
}

interface WriterServiceLevelsProps {
  services: ServiceSummary[];
  levels: WriterLevels;
  onChange: (slug: string, level: WriterLevel) => void;
}

export function WriterServiceLevels({ services, levels, onChange }: WriterServiceLevelsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 4 }}>
      <legend style={{ fontSize: 12, fontWeight: 600, marginBottom: 4 }}>{t('DOCS.WRITER_SERVICES')}</legend>
      <span style={{ fontSize: 'var(--cp-fs-small)', color: 'var(--cp-text-secondary)' }}>{t('DOCS.WRITER_SERVICES_HINT')}</span>
      <div style={{ maxHeight: 240, overflowY: 'auto', display: 'grid', gap: 'var(--cp-sp-2)' }}>
        {services.map((service) => (
          <div
            key={service.reg_slug}
            style={{ display: 'flex', gap: 'var(--cp-sp-3)', fontSize: 12, alignItems: 'center' }}
          >
            <span style={{ flex: 1, minWidth: 0 }}>
              <span>{service.reg_name || service.reg_slug}</span>{' '}
              <span className="cp-code" style={{ color: 'var(--cp-text-secondary)' }}>
                {service.reg_slug}
              </span>
            </span>
            <select
              className="cp-select"
              aria-label={t('DOCS.WRITER_LEVEL_OF', { service: service.reg_name || service.reg_slug })}
              value={levels[service.reg_slug] ?? 'none'}
              onChange={(event) => {
                const next = LEVELS.find((level) => level === event.target.value);
                if (next) onChange(service.reg_slug, next);
              }}
            >
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {t(`DOCS.WRITER_LEVEL.${level}`)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
