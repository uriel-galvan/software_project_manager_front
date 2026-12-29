import { useTranslation } from 'react-i18next';

interface ErrorBreakdownProps {
  codes: Record<string, number>;
  types: Record<string, number>;
}

/** `requests.exceptions.ConnectTimeout` → `ConnectTimeout`: el paquete sobra, el título lo conserva. */
function shortType(type: string): string {
  return type.split('.').pop() ?? type;
}

function sorted(counts: Record<string, number>): Array<[string, number]> {
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

/**
 * Dónde fallan las llamadas: un chip por código HTTP (>= 400) y otro por tipo de excepción
 * (las que no tuvieron respuesta). Solo cuentas; el hub nunca guarda mensajes.
 */
export function ErrorBreakdown({ codes, types }: ErrorBreakdownProps): React.ReactElement | null {
  const { t } = useTranslation();
  const byCode = sorted(codes);
  const byType = sorted(types);
  if (byCode.length === 0 && byType.length === 0) return null;

  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 4 }}>
      {byCode.map(([code, count]) => (
        <span
          key={`c-${code}`}
          className="cp-tag cp-code"
          title={t('ENDPOINT.ERROR_CODE_HINT')}
          style={{ background: 'var(--cp-warning-surface)', color: 'var(--cp-warning)' }}
        >
          {code} ×{count}
        </span>
      ))}
      {byType.map(([type, count]) => (
        <span
          key={`t-${type}`}
          className="cp-tag cp-code"
          title={`${t('ENDPOINT.ERROR_TYPE_HINT')}: ${type}`}
          style={{ background: 'var(--cp-warning-surface)', color: 'var(--cp-warning)' }}
        >
          {shortType(type)} ×{count}
        </span>
      ))}
    </span>
  );
}
