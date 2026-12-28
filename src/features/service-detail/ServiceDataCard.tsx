/** DUMB — «Datos del servicio»: equipo, alias de red y entorno. */
import { useTranslation } from 'react-i18next';
import { cleanPlaceholder } from '@/utils/placeholder';
import type { ServiceDetail } from '@/types/api';

interface ServiceDataCardProps {
  service: ServiceDetail;
  environment: string;
  /** Quien administra el servicio puede asignar el equipo desde sus ajustes. */
  canManage: boolean;
  onOpenSettings: () => void;
}

export function ServiceDataCard({ service, environment, canManage, onOpenSettings }: ServiceDataCardProps): React.ReactElement {
  const { t } = useTranslation();
  const team = cleanPlaceholder(service.reg_owner_team);
  const hosts = service.hosts.filter((host) => host.regd1_environment === environment);
  return (
    <section className="cp-card svc-card" aria-label={t('UX.SVC_DATA')}>
      <h2>{t('UX.SVC_DATA')}</h2>
      <dl className="svc-facts">
        <div>
          <dt>{t('SERVICE.TEAM')}</dt>
          <dd>
            {team || <span className="hub-muted">{t('UX.TEAM_UNASSIGNED')}</span>}
            {!team && canManage ? <button type="button" className="hub-link-button" onClick={onOpenSettings}>{t('UX.SVC_ASSIGN')}</button> : null}
          </dd>
        </div>
        <div>
          <dt>{t('UX.SVC_ALIASES')}</dt>
          <dd>
            {hosts.length === 0 ? <span className="hub-muted">—</span> : hosts.map((host) => (
              <span key={host.regd1_index} className="cp-tag cp-code">{host.regd1_host}</span>
            ))}
          </dd>
        </div>
        <div>
          <dt>{t('UX.SVC_ENVIRONMENT')}</dt>
          <dd><span className="cp-code">{environment}</span></dd>
        </div>
      </dl>
    </section>
  );
}
