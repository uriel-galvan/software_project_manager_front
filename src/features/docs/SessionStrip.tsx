/** Quién eres para el hub y qué puedes administrar; o cómo entrar con Keycloak. */
import { useTranslation } from 'react-i18next';
import { keycloakLoginUrl } from '@/api/client';
import { Icon } from '@/components/common/Icon';
import { unsuppress } from '@/utils/autoLogin';
import { PERMISSION } from '@/utils/permissions';
import type { Me } from '@/types/api';

interface SessionStripProps {
  me: Me | null;
  isLoading: boolean;
  documentableCount: number;
  manageableCount: number;
  onLogout: () => void;
}

export function SessionStrip({
  me,
  isLoading,
  documentableCount,
  manageableCount,
  onLogout,
}: SessionStripProps): React.ReactElement | null {
  const { t } = useTranslation();
  if (isLoading) return null;

  const isAdmin = me?.permissions?.includes(PERMISSION.HUB_ADMIN) ?? false;

  return (
    <div
      className="cp-banner hub-session-strip"
      style={{
        alignItems: 'center',
        marginBottom: 'var(--cp-sp-4)',
        background: 'var(--cp-bg-tinted)',
        border: '1px solid var(--cp-border)',
      }}
    >
      <Icon name={me?.authenticated ? 'verified_user' : 'lock_open'} size={16} />
      {me?.authenticated ? (
        <>
          <span>
            {t('DOCS.SESSION_AS', { login: me.login })}{' '}
            <strong>
              {isAdmin
                ? t('DOCS.SESSION_ADMIN')
                : t('DOCS.SESSION_DOCUMENTS', {
                    documents: documentableCount,
                    manages: manageableCount,
                  })}
            </strong>
          </span>
          <button
            type="button"
            className="cp-btn cp-btn--ghost"
            style={{ marginLeft: 'auto' }}
            onClick={onLogout}
          >
            {t('DOCS.LOGOUT')}
          </button>
        </>
      ) : (
        <>
          <span>{t('DOCS.SESSION_ANON')}</span>
          <a
            className="cp-btn cp-btn--primary"
            style={{ marginLeft: 'auto', textDecoration: 'none' }}
            href={keycloakLoginUrl(`/${window.location.hash}`)}
            onClick={unsuppress}
          >
            {t('DOCS.LOGIN')}
          </a>
        </>
      )}
    </div>
  );
}
