/** DUMB — la tabla de personas del panel de accesos. Solo pinta y avisa; las decisiones son del padre. */
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utils/format';
import type { HubPerson, PersonStatus } from '@/types/access';

export const PEOPLE_COLUMNS = '1.6fr 1.5fr 120px 120px 250px';

const STATUS_COLOR: Record<PersonStatus, string> = {
  pending: 'var(--cp-warning)',
  approved: 'var(--cp-success)',
  revoked: 'var(--cp-text-muted)',
};

interface PeopleTableProps {
  people: HubPerson[];
  /** Correo de quien mira el panel: no se puede revocar a sí misma. */
  currentEmail: string;
  onEdit: (person: HubPerson) => void;
  onApprove: (person: HubPerson) => void;
  onRevoke: (person: HubPerson) => void;
}

export function PeopleTable({
  people,
  currentEmail,
  onEdit,
  onApprove,
  onRevoke,
}: PeopleTableProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <>
      <div className="cp-thead" style={{ gridTemplateColumns: PEOPLE_COLUMNS, gap: 'var(--cp-sp-3)' }}>
        <span>{t('ACCESS.COL_PERSON')}</span>
        <span>{t('ACCESS.COL_ACCESS')}</span>
        <span>{t('ACCESS.COL_LAST_LOGIN')}</span>
        <span>{t('ACCESS.COL_STATUS')}</span>
        <span />
      </div>
      {people.map((person) => {
        const isSelf = person.email === currentEmail;
        const slugs = Object.keys(person.levels).sort();
        return (
          <div
            key={person.kcu_index}
            className="cp-trow"
            style={{
              gridTemplateColumns: PEOPLE_COLUMNS,
              gap: 'var(--cp-sp-3)',
              fontSize: 12,
              opacity: person.status === 'revoked' ? 0.6 : 1,
            }}
          >
            <span style={{ minWidth: 0 }}>
              <strong style={{ wordBreak: 'break-all' }}>{person.email}</strong>
              {person.name && person.name !== person.email ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}> · {person.name}</span>
              ) : null}
              {person.is_admin || person.is_env_admin ? (
                <span className="cp-tag" style={{ marginLeft: 6 }}>
                  {t('ACCESS.ADMIN_TAG')}
                </span>
              ) : null}
            </span>
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {person.status === 'approved' && (person.is_admin || person.is_env_admin) ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}>{t('ACCESS.ALL_SERVICES')}</span>
              ) : slugs.length === 0 ? (
                <span style={{ color: 'var(--cp-text-secondary)' }}>{t('ACCESS.NO_SERVICES')}</span>
              ) : (
                slugs.map((slug) => (
                  <span key={slug} className="cp-tag cp-code" title={t(`ACCESS.LEVEL.${person.levels[slug]}`)}>
                    {slug} · {t(`ACCESS.LEVEL_SHORT.${person.levels[slug]}`)}
                  </span>
                ))
              )}
            </span>
            <span style={{ color: 'var(--cp-text-secondary)' }}>
              {person.kcu_last_login_at ? formatDate(person.kcu_last_login_at) : t('COMMON.REL_NEVER')}
            </span>
            <span style={{ fontWeight: 600, color: STATUS_COLOR[person.status] }}>
              {t(`ACCESS.STATUS.${person.status}`)}
            </span>
            <span style={{ display: 'flex', gap: 'var(--cp-sp-2)', justifyContent: 'flex-end' }}>
              {person.status !== 'approved' ? (
                <button type="button" className="cp-btn cp-btn--primary" onClick={() => onApprove(person)}>
                  {t(person.status === 'pending' ? 'ACCESS.APPROVE' : 'ACCESS.REACTIVATE')}
                </button>
              ) : null}
              {person.status === 'approved' ? (
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onEdit(person)}>
                  {t('DOCS.EDIT')}
                </button>
              ) : null}
              {person.status !== 'revoked' && !isSelf && !person.is_env_admin ? (
                <button type="button" className="cp-btn cp-btn--ghost" onClick={() => onRevoke(person)}>
                  {person.status === 'pending' ? t('ACCESS.REJECT') : t('DOCS.REVOKE')}
                </button>
              ) : null}
            </span>
          </div>
        );
      })}
    </>
  );
}
