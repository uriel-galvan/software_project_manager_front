/** SMART — a qué sistema pertenece el servicio (su backend y su frontend juntos) y acceso a sus guías. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { routeToHash } from '@/hooks/useHashRoute';
import type { ServiceDetail } from '@/types/api';
import { canManageService } from '@/utils/permissions';
import { ServiceSystemForm } from './ServiceSystemForm';
import './serviceSystem.css';
import { useEnvironment, useMe, useNotify } from '@/stores/hubSelectors';

interface ServiceSystemCardProps {
  service: ServiceDetail;
  onOpenService: (slug: string) => void;
  /** Tras crear, editar o disolver: la ficha recarga su `system`. */
  onChanged: () => void;
}

export function ServiceSystemCard({ service, onOpenService, onChanged }: ServiceSystemCardProps): React.ReactElement | null {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const me = useMe();
  const notify = useNotify();
  const [editing, setEditing] = useState(false);
  const system = service.system ?? null;
  const canEdit = canManageService(me, service.reg_slug);
  if (!system && !canEdit) return null;

  return (
    <section className="cp-card service-system" aria-label={t('SYSTEM_GROUP.TITLE')}>
      <header>
        <h2>{t('SYSTEM_GROUP.TITLE')}</h2>
        {canEdit ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setEditing(true)}>
            {t(system ? 'SYSTEM_GROUP.EDIT' : 'SYSTEM_GROUP.CREATE')}
          </button>
        ) : null}
      </header>
      {system ? (
        <>
          <p className="service-system-name">
            <strong>{system.name}</strong>
            <span className="service-system-role">{t(`SYSTEM_GROUP.ROLE.${system.role}`)}</span>
          </p>
          <ul className="service-system-members" aria-label={t('SYSTEM_GROUP.MEMBERS')}>
            {system.members.map((member) => (
              <li key={member.service}>
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onOpenService(member.service)}>
                  {member.name}
                </button>
                <span className="service-system-role">{t(`SYSTEM_GROUP.ROLE.${member.role}`)}</span>
              </li>
            ))}
            {system.members.length === 0 ? <li className="service-system-role">{t('SYSTEM_GROUP.ALONE')}</li> : null}
          </ul>
          <a className="cp-btn cp-btn--ghost service-system-guides"
            href={`#${routeToHash({ env: environment, screen: 'globalGuides', search: `system=${encodeURIComponent(system.slug)}` })}`}>
            {t('SYSTEM_GROUP.SEE_GUIDES')}
          </a>
        </>
      ) : <p className="service-system-role">{t('SYSTEM_GROUP.NONE')}</p>}
      {editing ? (
        <ServiceSystemForm service={service} onClose={() => setEditing(false)} onSaved={(message) => {
          setEditing(false);
          notify(message, 'success');
          onChanged();
        }} />
      ) : null}
    </section>
  );
}
