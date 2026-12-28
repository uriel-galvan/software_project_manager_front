/** DUMB — una etiqueta, su porcentaje y una barra de progreso accesible. */
import { formatPct } from '@/utils/docs';

interface ProgressRowProps {
  label: string;
  /** 0–100. */
  value: number;
  /** Color de la barra; por omisión, el primario. */
  color?: string;
}

export function ProgressRow({ label, value, color }: ProgressRowProps): React.ReactElement {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="cp-progress-row">
      <div className="cp-progress-label"><span>{label}</span><strong>{formatPct(value)}</strong></div>
      <div className="cp-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
        <span style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
