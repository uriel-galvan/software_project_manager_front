/** DUMB — resumen compacto de las guías de un servicio: «2 publicadas · 1 por revisar». */
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { compactCountParts, type CountTone, type ServiceGuideCounts } from '@/utils/guidesIndex';

const TONE_COLORS: Record<CountTone, { color: string; fontWeight: number }> = {
  plain: { color: 'var(--cp-text-primary)', fontWeight: 400 },
  review: { color: 'var(--cp-info-dark)', fontWeight: 600 },
  warn: { color: 'var(--cp-warning)', fontWeight: 600 },
  muted: { color: 'var(--cp-text-secondary)', fontWeight: 400 },
};

export function GuideCountsSummary({
  counts,
}: {
  counts: ServiceGuideCounts;
}): React.ReactElement {
  const { t } = useTranslation();
  const parts = compactCountParts(counts);
  return (
    <>
      {parts.map((part, index) => (
        <Fragment key={part.kind}>
          {/* Cada pieza es una unidad (no se parte «2 pendientes de / vigencia»); entre piezas sí se puede saltar de línea. */}
          <span style={{ ...TONE_COLORS[part.tone], whiteSpace: 'nowrap' }}>
            {t(`GUIDES_HUB.COUNT_${part.kind.toUpperCase()}`, { count: part.count })}
          </span>
          {index < parts.length - 1 ? (
            <span style={{ color: 'var(--cp-text-muted)' }}>{' · '}</span>
          ) : null}
        </Fragment>
      ))}
    </>
  );
}
