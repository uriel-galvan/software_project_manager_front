import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchFrontend, saveFrontend } from '@/api/guides.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { ErrorState } from '@/components/common/ErrorState';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { useMutation } from '@/hooks/useMutation';
import type { FrontendCard, FrontendFramework } from '@/types/guides';
import { canManageService } from '@/utils/permissions';
import './serviceFrontend.css';
import { useHubLoading, useMe, useNotify, useServiceName, useServices } from '@/stores/hubSelectors';

const FRAMEWORKS: readonly FrontendFramework[] = ['angular', 'react', 'otro'];
const BACKEND_MAX = 100;

export function ServiceFrontendCard({ service, onOpenService, readOnly = false }: {
  service: string;
  onOpenService: (slug: string) => void;
  readOnly?: boolean;
}): React.ReactElement {
  const { t } = useTranslation();
  const me = useMe();
  const notify = useNotify();
  const hubServices = useServices();
  const serviceName = useServiceName();
  const id = useId();
  const [editing, setEditing] = useState(false);
  const canEdit = !readOnly && canManageService(me, service);
  const request = useAsync(async (signal) => {
    try {
      return { card: await fetchFrontend(service, signal) };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return { card: null };
      throw error;
    }
  }, [service]);
  const card = request.data?.card;

  return (
    <section className="cp-card service-frontend" aria-labelledby={id}>
      <header>
        <h2 id={id}>{t('FRONTEND.TITLE')}</h2>
        {request.data && canEdit ? (
          <button type="button" className="cp-btn cp-btn--ghost" disabled={request.isLoading}
            onClick={() => setEditing(true)}>
            {t(card ? 'FRONTEND.EDIT' : 'FRONTEND.REGISTER')}
          </button>
        ) : null}
      </header>
      {request.error ? <ErrorState error={request.error} onRetry={request.reload} />
        : !request.data ? <TableSkeleton columns="1fr 1fr" rows={2} />
        : card ? (
          <dl className="service-frontend-facts">
            <div><dt>{t('FRONTEND.FRAMEWORK')}</dt><dd>{t(`FRONTEND.FRAMEWORKS.${card.framework}`)}</dd></div>
            <div>
              <dt>{t('FRONTEND.BACKENDS')}</dt>
              <dd>{card.backends.length ? (
                <ul className="service-frontend-backends">
                  {card.backends.map((slug) => (
                    <li key={slug}>
                      {hubServices.some((item) => item.reg_slug === slug) ? (
                        <button type="button" className="cp-btn cp-btn--ghost"
                          onClick={() => onOpenService(slug)}>{serviceName(slug)}</button>
                      ) : <code>{slug}</code>}
                    </li>
                  ))}
                </ul>
              ) : t('FRONTEND.NO_BACKENDS')}</dd>
            </div>
          </dl>
        ) : <p>{t('FRONTEND.NOT_REGISTERED')}</p>}
      {editing && canEdit ? (
        <FrontendForm service={service} card={card ?? null} onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            request.reload();
            notify(t('FRONTEND.SAVED'), 'success');
          }} />
      ) : null}
    </section>
  );
}

function FrontendForm({ service, card, onClose, onSaved }: {
  service: string;
  card: FrontendCard | null;
  onClose: () => void;
  onSaved: () => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const services = useServices();
  const isLoading = useHubLoading();
  const name = useServiceName();
  const id = useId();
  const label = t(card ? 'FRONTEND.EDIT' : 'FRONTEND.REGISTER');
  const [framework, setFramework] = useState<FrontendFramework | ''>(card?.framework ?? '');
  const [backends, setBackends] = useState(card?.backends ?? []);
  const [candidate, setCandidate] = useState('');
  const mutation = useMutation(saveFrontend);
  const selected = new Set(backends);
  const options = services.filter(({ reg_slug }) => reg_slug !== service && !selected.has(reg_slug))
    .sort((a, b) => (a.reg_name || a.reg_slug).localeCompare(b.reg_name || b.reg_slug));
  const canAdd = backends.length < BACKEND_MAX && !mutation.isRunning;
  const dirty = !card || framework !== card.framework || backends.length !== card.backends.length
    || card.backends.some((slug) => !selected.has(slug));

  const close = (): void => {
    if (!mutation.isRunning) onClose();
  };

  return (
    <Modal header={<strong>{label}</strong>} ariaLabel={label} onClose={close}
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={close} disabled={mutation.isRunning}>
            {t('DOCS.CANCEL')}
          </button>
          <button type="submit" className="cp-btn cp-btn--primary" form={id}
            disabled={!framework || !dirty || mutation.isRunning}>{t('FRONTEND.SAVE')}</button>
        </>
      }>
      <form id={id} className="service-frontend-form" onSubmit={async (event) => {
        event.preventDefault();
        if (!framework || !dirty || mutation.isRunning) return;
        if (await mutation.run(service, { framework, backends })) onSaved();
      }}>
        <label>
          {t('FRONTEND.FRAMEWORK')}
          <select className="cp-select" value={framework} disabled={mutation.isRunning} onChange={(event) => {
            const value = event.target.value;
            setFramework(FRAMEWORKS.find((item) => item === value) ?? '');
          }}>
            <option value="">{t('FRONTEND.CHOOSE_FRAMEWORK')}</option>
            {FRAMEWORKS.map((item) => <option key={item} value={item}>{t(`FRONTEND.FRAMEWORKS.${item}`)}</option>)}
          </select>
        </label>
        <label>
          {t('FRONTEND.BACKENDS')}
          <select className="cp-select" value={candidate} disabled={!canAdd || !options.length}
            onChange={(event) => setCandidate(event.target.value)}>
            <option value="">{t(isLoading ? 'FRONTEND.LOADING_SERVICES' : 'FRONTEND.CHOOSE_BACKEND')}</option>
            {options.map(({ reg_slug, reg_name }) => (
              <option key={reg_slug} value={reg_slug}>{reg_name ? `${reg_name} (${reg_slug})` : reg_slug}</option>
            ))}
          </select>
        </label>
        <button type="button" className="cp-btn cp-btn--ghost" disabled={!candidate || !canAdd}
          onClick={() => {
            if (!options.some(({ reg_slug }) => reg_slug === candidate)) return;
            setBackends([...backends, candidate]);
            setCandidate('');
          }}>{t('FRONTEND.ADD_BACKEND')}</button>
        {backends.length >= BACKEND_MAX ? <p>{t('FRONTEND.MAX_BACKENDS', { count: BACKEND_MAX })}</p> : null}
        {backends.length ? (
          <ul className="service-frontend-backends">
            {backends.map((slug) => (
              <li key={slug}>
                <button type="button" className="cp-btn cp-btn--ghost" disabled={mutation.isRunning}
                  onClick={() => setBackends(backends.filter((item) => item !== slug))}>
                  {t('FRONTEND.REMOVE_BACKEND', { name: name(slug) })}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {mutation.error ? <ApiErrorBanner error={mutation.error} /> : null}
      </form>
    </Modal>
  );
}
