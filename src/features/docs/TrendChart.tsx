/** Tendencia del avance de un servicio: documentado y vigente, un punto por día (escala fija 0–100). */
import { useTranslation } from 'react-i18next';
import { formatDelta, formatPct, sparklinePoints, trendDelta } from '@/utils/docs';
import type { DocHistoryPoint } from '@/types/api';

const WIDTH = 320;
const HEIGHT = 64;

interface TrendChartProps {
  service: string;
  points: readonly DocHistoryPoint[];
}

export function TrendChart({ service, points }: TrendChartProps): React.ReactElement {
  const { t } = useTranslation();

  if (points.length === 0) {
    return <div style={{ color: 'var(--cp-text-secondary)' }}>{t('DOCS.TREND_EMPTY')}</div>;
  }

  const last = points[points.length - 1];
  const series: { key: 'documented_pct' | 'current_pct'; label: string; color: string }[] = [
    { key: 'documented_pct', label: t('DOCS.TREND_DOCUMENTED'), color: 'var(--cp-brand)' },
    { key: 'current_pct', label: t('DOCS.TREND_CURRENT'), color: 'var(--cp-success)' },
  ];

  return (
    <div style={{ display: 'flex', gap: 'var(--cp-sp-5)', flexWrap: 'wrap', alignItems: 'center' }}>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`-4 -4 ${WIDTH + 8} ${HEIGHT + 8}`}
        role="img"
        aria-label={t('DOCS.TREND_ARIA', {
          service,
          documented: formatPct(last.documented_pct),
          current: formatPct(last.current_pct),
        })}
        style={{ background: 'var(--cp-bg-inset)', borderRadius: 'var(--cp-r-sm)' }}
      >
        {series.map(({ key, color }) => {
          const line = sparklinePoints(points, key, WIDTH, HEIGHT);
          // Con un solo día `line` es un único punto «x,y»: se dibuja como círculo.
          const [cx, cy] = line.split(',');
          return points.length === 1 ? (
            <circle key={key} cx={cx} cy={cy} r={3} fill={color} />
          ) : (
            <polyline
              key={key}
              points={line}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
      <div style={{ display: 'grid', gap: 4 }}>
        {series.map(({ key, label, color }) => (
          <div key={key} style={{ display: 'flex', gap: 'var(--cp-sp-3)', alignItems: 'baseline' }}>
            <span
              aria-hidden="true"
              style={{ width: 10, height: 10, borderRadius: 2, background: color, alignSelf: 'center' }}
            />
            <span>{label}</span>
            <strong>{formatPct(last[key])}</strong>
            <span style={{ color: 'var(--cp-text-secondary)' }}>{formatDelta(trendDelta(points, key))}</span>
          </div>
        ))}
        <div style={{ color: 'var(--cp-text-secondary)' }}>
          {points.length === 1
            ? t('DOCS.TREND_ONE', { date: last.date })
            : t('DOCS.TREND_RANGE', { from: points[0].date, to: last.date })}
        </div>
      </div>
    </div>
  );
}
