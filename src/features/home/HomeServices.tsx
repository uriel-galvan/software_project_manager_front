/** DUMB — los servicios de un vistazo: los más usados, con su estado dicho en palabras. */
import { useTranslation } from 'react-i18next';
import { HealthDot } from '@/components/common/HealthDot';
import { useHealthCopy } from '@/features/health/useHealthCopy';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { ServiceRow } from '@/types/ui';

interface HomeServicesProps {
  env: Environment;
  rows: readonly ServiceRow[];
  isLoading: boolean;
  onOpenHealth: (slug: string) => void;
}

export function HomeServices({ env, rows, isLoading, onOpenHealth }: HomeServicesProps): React.ReactElement {
  const { t, i18n } = useTranslation();
  const copy = useHealthCopy();
  const number = new Intl.NumberFormat(i18n.language);
  return (
    <section className="hub-home-card hub-home-services" aria-labelledby="hub-home-services">
      <header className="hub-home-card-head">
        <h2 id="hub-home-services">{t('UX.HOME_SERVICES_TITLE')}</h2>
        <a href={`#${routeToHash({ screen: 'services', env })}`}>{t('UX.HOME_SERVICES_ALL')}</a>
      </header>
      <div className="hub-table-scroll" aria-busy={isLoading}>
        <table className="hub-data-table">
          <thead>
            <tr>
              <th scope="col">{t('SERVICES.COL_SERVICE')}</th>
              <th scope="col">{t('SERVICES.COL_TEAM')}</th>
              <th scope="col" className="cp-num">{t('SERVICES.COL_ENDPOINTS')}</th>
              <th scope="col" className="cp-num">{t('SERVICES.COL_CONSUMERS')}</th>
              <th scope="col">{t('SERVICES.COL_HEALTH')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug}>
                <td className="hub-name"><a href={`#${routeToHash({ screen: 'service', env, slug: row.slug })}`}>{row.name}</a></td>
                <td className={row.team ? undefined : 'hub-muted'}>{row.team || t('UX.TEAM_UNASSIGNED')}</td>
                <td className="cp-num">{number.format(row.endpointCount)}</td>
                <td className={row.consumerCount ? 'cp-num' : 'cp-num hub-muted'}>
                  {row.consumerCount ? t('UX.USED_BY', { count: row.consumerCount }) : t('UX.USED_BY_NONE')}
                </td>
                <td>
                  <HealthDot status={row.health.status} label={copy.label(row.health.status)}
                    tooltip={copy.tooltip(row.health, true)} onClick={() => onOpenHealth(row.slug)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
