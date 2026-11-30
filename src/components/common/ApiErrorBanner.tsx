import { useTranslation } from 'react-i18next';
import type { ApiError } from '@/api/client';

export function ApiErrorBanner({ error }: { error: ApiError }): React.ReactElement {
  const { t } = useTranslation();
  const details = error.details.filter(({ path, message }) => path || message !== error.message);
  return (
    <div className="cp-banner cp-banner--error" role="alert" style={{ display: 'grid', gap: 'var(--cp-sp-2)', overflowWrap: 'anywhere' }}>
      <strong>{t(error.i18nKey)}</strong>
      {error.status === 400 || error.status === 409 || error.details.length ? <p>{error.message}</p> : null}
      {details.length ? (
        <ul>{details.map(({ path, message }, index) => (
          <li key={index}>{path ? <><code>{path}</code>{' '}</> : null}{message}</li>
        ))}</ul>
      ) : null}
    </div>
  );
}
