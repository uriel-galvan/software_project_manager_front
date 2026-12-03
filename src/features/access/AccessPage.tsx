/** SMART — el panel del administrador: quién entró, aprobar, revocar y dar acceso por servicio. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { approvePerson, fetchPeople, revokePerson } from '@/api/access.api';
import { ApiError } from '@/api/client';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useHub } from '@/features/shell/HubContext';
import { useAsync } from '@/hooks/useAsync';
import { filterPeople, pendingCount, type PeopleFilter } from '@/utils/access';
import type { HubPerson } from '@/types/access';
import { PEOPLE_COLUMNS, PeopleTable } from './PeopleTable';
import { PersonEditModal } from './PersonEditModal';

const FILTERS: readonly PeopleFilter[] = ['all', 'pending', 'approved', 'revoked'];

export function AccessPage(): React.ReactElement {
  const { t } = useTranslation();
  const hub = useHub();
  const people = useAsync<HubPerson[]>((signal) => fetchPeople(signal), []);
  const [filter, setFilter] = useState<PeopleFilter>('pending');
  const [editing, setEditing] = useState<HubPerson | null>(null);
  const [revoking, setRevoking] = useState<HubPerson | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const all = people.data ?? [];
  const shown = filterPeople(all, filter);
  const currentEmail = hub.me?.email ?? '';
  const fail = (cause: unknown): void =>
    hub.notify(cause instanceof ApiError ? cause.message : String(cause), 'error');

  const approve = (person: HubPerson): void => {
    approvePerson(person.kcu_index)
      .then(() => {
        hub.notify(t('ACCESS.APPROVED_OK', { email: person.email }), 'success');
        people.reload();
      })
      .catch(fail);
  };

  const confirmRevoke = (): void => {
    if (!revoking) return;
    setIsBusy(true);
    revokePerson(revoking.kcu_index)
      .then(() => {
        hub.notify(t('ACCESS.REVOKED_OK', { email: revoking.email }), 'success');
        people.reload();
      })
      .catch(fail)
      .finally(() => {
        setIsBusy(false);
        setRevoking(null);
      });
  };

  return (
    <section className="hub-page">
      <div style={{ marginBottom: 'var(--cp-sp-4)' }}>
        <h1>{t('ACCESS.TITLE')}</h1>
        <div style={{ fontSize: 12, color: 'var(--cp-text-secondary)', marginTop: 3 }}>{t('ACCESS.INTRO')}</div>
      </div>

      <section className="cp-card">
        <div className="cp-card-head">
          <div className="cp-seg" role="group" aria-label={t('ACCESS.FILTER')}>
            {FILTERS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={filter === option}
                className={filter === option ? 'is-active' : undefined}
                onClick={() => setFilter(option)}
              >
                {t(`ACCESS.FILTER_${option.toUpperCase()}`)}
                {option === 'pending' && pendingCount(all) > 0 ? ` (${pendingCount(all)})` : ''}
              </button>
            ))}
          </div>
        </div>

        {people.isLoading ? <TableSkeleton rows={4} columns={PEOPLE_COLUMNS} /> : null}
        {!people.isLoading && people.error ? (
          <EmptyState compact icon="lock" title={t('ACCESS.FORBIDDEN')} body={people.error.message} />
        ) : null}
        {!people.isLoading && !people.error && shown.length === 0 ? (
          <EmptyState compact icon="group_off" title={t('ACCESS.EMPTY')} body={t('ACCESS.EMPTY_BODY')} />
        ) : null}
        {!people.error && shown.length > 0 ? (
          <PeopleTable
            people={shown}
            currentEmail={currentEmail}
            onEdit={setEditing}
            onApprove={approve}
            onRevoke={setRevoking}
          />
        ) : null}
      </section>

      {editing ? (
        <PersonEditModal
          person={editing}
          services={hub.services}
          isSelf={editing.email === currentEmail}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            hub.notify(t('DOCS.SAVED_OK'), 'success');
            people.reload();
          }}
        />
      ) : null}

      {revoking ? (
        <Modal
          size="sm"
          onClose={() => setRevoking(null)}
          header={<div style={{ fontSize: 14, fontWeight: 600 }}>{t('ACCESS.REVOKE_TITLE', { email: revoking.email })}</div>}
          footer={
            <>
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setRevoking(null)}>
                {t('DOCS.CANCEL')}
              </button>
              <button
                type="button"
                className="cp-btn cp-btn--primary"
                style={{ marginLeft: 'auto' }}
                disabled={isBusy}
                onClick={confirmRevoke}
              >
                {t('DOCS.REVOKE')}
              </button>
            </>
          }
        >
          <p style={{ fontSize: 12 }}>{t('ACCESS.REVOKE_BODY')}</p>
        </Modal>
      ) : null}
    </section>
  );
}
