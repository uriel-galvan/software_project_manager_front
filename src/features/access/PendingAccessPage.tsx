/** DUMB — lo que ve quien entró con Keycloak pero el administrador aún no le da acceso, o se lo quitó. */
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import type { Me } from '@/types/api';

interface PendingAccessPageProps {
  me: Me;
  onLogout: () => void;
}

export function PendingAccessPage({ me, onLogout }: PendingAccessPageProps): React.ReactElement {
  const { t } = useTranslation();
  const isRevoked = me.status === 'revoked';
  return (
    <section className="hub-page">
      <EmptyState
        headingLevel={1}
        icon={isRevoked ? 'block' : 'hourglass_top'}
        title={t(isRevoked ? 'ACCESS.REVOKED_TITLE' : 'ACCESS.PENDING_TITLE')}
        body={t(isRevoked ? 'ACCESS.REVOKED_BODY' : 'ACCESS.PENDING_BODY', { email: me.email ?? me.login ?? '' })}
        action={
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onLogout}>
            {t('DOCS.LOGOUT')}
          </button>
        }
      />
    </section>
  );
}
