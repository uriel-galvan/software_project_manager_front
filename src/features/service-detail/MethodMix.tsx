/** DUMB — «Qué expone»: el reparto de endpoints por verbo HTTP, en barra y en palabras. */
import { useTranslation } from 'react-i18next';
import { methodTokens } from '@/utils/tokens';
import type { MethodShare } from './serviceTabs';

interface MethodMixProps {
  shares: MethodShare[];
}

export function MethodMix({ shares }: MethodMixProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card svc-card" aria-label={t('UX.SVC_EXPOSES')}>
      <h2>{t('UX.SVC_EXPOSES')}</h2>
      {shares.length === 0 ? (
        <p className="hub-muted">{t('UX.SVC_EXPOSES_NONE')}</p>
      ) : (
        <>
          <div className="svc-mix-bar" role="img" aria-label={t('UX.SVC_EXPOSES')}>
            {shares.map((share) => (
              <span
                key={share.method}
                title={`${share.method} ${share.count}`}
                style={{ width: `${share.percent}%`, background: methodTokens(share.method).fg }}
              />
            ))}
          </div>
          <ul className="svc-mix-legend">
            {shares.map((share) => (
              <li key={share.method}>
                <span className="svc-mix-dot" style={{ background: methodTokens(share.method).fg }} />
                <strong className="cp-code">{share.method} {share.count}</strong>
                <span className="hub-muted">{t(`UX.VERB_${share.method}`)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
