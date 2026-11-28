/**
 * SMART — en la ficha de un servicio: si es un frontend, con qué framework y qué backends consume.
 * Las guías de uso lo necesitan para saber cómo documentar. Registrarlo pide `SERVICE.MANAGE`.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchFrontend } from '@/api/guides.api';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { useMe } from '@/hooks/useMe';
import { canManage } from '@/utils/guides';
import { FrontendFormModal } from './FrontendFormModal';
import type { FrontendInfo } from '@/types/api';

export function FrontendCard({ slug }: { slug: string }): React.ReactElement | null {
  const { t } = useTranslation();
  const hub = useHub();
  const me = useMe();
  const frontend = useAsync<FrontendInfo>((signal) => fetchFrontend(slug, signal), [slug]);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const canEdit = me.data !== null && canManage(me.data, slug);
  // 404 = el servicio existe pero no está registrado como frontend: es un estado, no un fallo.
  const isNotFrontend = frontend.error?.status === 404;
  const hasFailed = frontend.error !== null && !isNotFrontend;

  if (frontend.isLoading && !frontend.data && !frontend.error) return null;
  // Un servicio que no es frontend no necesita ruido, salvo para quien puede registrarlo.
  if (isNotFrontend && !canEdit) return null;

  return (
    <>
      <div
        className="cp-card"
        style={{
          margin: 'var(--cp-sp-4) var(--cp-sp-5) 0',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--cp-sp-4)',
          flexWrap: 'wrap',
          padding: '10px var(--cp-sp-4)',
          fontSize: 12,
        }}
      >
        <strong>{t('FRONTEND.TITLE')}</strong>

        {frontend.data ? (
          <>
            <span className="cp-tag">
              {t(`FRONTEND.FRAMEWORK_${frontend.data.framework.toUpperCase()}`)}
            </span>
            <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ color: 'var(--cp-text-secondary)' }}>{t('FRONTEND.CONSUMES')}</span>
              {frontend.data.backends.length === 0 ? (
                <span style={{ color: 'var(--cp-text-muted)' }}>{t('FRONTEND.NO_BACKENDS')}</span>
              ) : (
                frontend.data.backends.map((backend) => (
                  <span key={backend} className="cp-tag cp-code">
                    {backend}
                  </span>
                ))
              )}
            </span>
          </>
        ) : null}

        {isNotFrontend ? (
          <span style={{ color: 'var(--cp-text-secondary)' }}>{t('FRONTEND.NOT_REGISTERED')}</span>
        ) : null}

        {hasFailed ? (
          <>
            <span style={{ color: 'var(--cp-text-secondary)' }}>
              {t(frontend.error?.i18nKey ?? 'ERRORS.UNKNOWN')}
            </span>
            <button type="button" className="cp-btn cp-btn--ghost" onClick={frontend.reload}>
              {t('COMMON.RETRY')}
            </button>
          </>
        ) : null}

        {canEdit && (frontend.data || isNotFrontend) ? (
          <button
            type="button"
            className="cp-btn cp-btn--ghost"
            style={{ marginLeft: 'auto' }}
            onClick={() => setIsFormOpen(true)}
          >
            {t(frontend.data ? 'FRONTEND.EDIT' : 'FRONTEND.REGISTER')}
          </button>
        ) : null}
      </div>

      {isFormOpen ? (
        <FrontendFormModal
          slug={slug}
          current={frontend.data}
          services={hub.services}
          onClose={() => setIsFormOpen(false)}
          onSaved={() => {
            setIsFormOpen(false);
            hub.notify(t('FRONTEND.SAVED_OK'), 'success');
            frontend.reload();
          }}
        />
      ) : null}
    </>
  );
}
