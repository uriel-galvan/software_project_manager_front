/** DUMB — el acceso de quien ya está aprobada: a qué entra y con qué nivel, y editarlo o quitarlo. */
import { useTranslation } from 'react-i18next';
import type { HubPerson } from '@/types/access';
import { LevelsHelp } from './LevelsHelp';

interface PersonSummaryPanelProps {
  person: HubPerson;
  /** No se puede revocar a una misma ni a quien es administradora por el entorno. */
  canRevoke: boolean;
  onEdit: (person: HubPerson) => void;
  onRevoke: (person: HubPerson) => void;
}

export function PersonSummaryPanel({ person, canRevoke, onEdit, onRevoke }: PersonSummaryPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const name = person.name && person.name !== person.email ? person.name : person.email;
  const slugs = Object.keys(person.levels).sort();
  const isAdmin = person.is_admin || person.is_env_admin;
  return (
    <section className="cp-card hub-people-panel" aria-label={t('UX.PPL_ACCESS_OF', { name })}>
      <div className="hub-people-panel-body">
        <h2>{t('UX.PPL_ACCESS_OF', { name })}</h2>
        <p className="hub-muted">{person.email}</p>
        <LevelsHelp />
        {isAdmin ? (
          <p>{t('ACCESS.ADMIN_SEES_ALL')}</p>
        ) : slugs.length === 0 ? (
          <p className="hub-muted">{t('ACCESS.NO_SERVICES')}</p>
        ) : (
          <ul className="hub-people-levels">
            {slugs.map((slug) => (
              <li key={slug}>
                <span className="cp-code">{slug}</span>
                <span className="cp-tag">{t(`ACCESS.LEVEL.${person.levels[slug]}`)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="hub-people-panel-foot">
        {canRevoke ? (
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onRevoke(person)}>{t('DOCS.REVOKE')}</button>
        ) : null}
        <button type="button" className="cp-btn cp-btn--primary" style={{ marginLeft: 'auto' }} onClick={() => onEdit(person)}>
          {t('UX.PPL_EDIT')}
        </button>
      </div>
    </section>
  );
}
