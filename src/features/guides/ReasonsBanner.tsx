import { useTranslation } from 'react-i18next';
import { failureReasons } from '@/utils/guides';
import type { ApiError } from '@/api/client';

/**
 * Un fallo del hub con TODOS sus motivos: publicar dice qué casilla falta y qué captura sobra,
 * y ninguno se recorta.
 */
export function ReasonsBanner({ error }: { error: ApiError }): React.ReactElement {
  const { t } = useTranslation();
  const reasons = failureReasons(error);
  const hasList = error.reasons.length > 0;
  return (
    <div className="cp-banner cp-banner--error" role="alert" style={{ display: 'block' }}>
      {hasList ? (
        <>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{error.message}</div>
          <div style={{ marginBottom: 4 }}>{t('GUIDES.REASONS_TITLE', { count: reasons.length })}</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {reasons.map((reason, index) => (
              <li key={`${index}-${reason}`}>{reason}</li>
            ))}
          </ul>
        </>
      ) : (
        <div>{error.message || t('ERRORS.UNKNOWN')}</div>
      )}
    </div>
  );
}
