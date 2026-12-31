/** SMART — Personas y accesos: pendientes primero, y a la derecha lo que decide la administradora sobre quien eligió. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchPeople, revokePerson } from '@/api/access.api';
import { ApiError } from '@/api/client';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { filterPeople, pendingCount, type PeopleFilter } from '@/utils/access';
import type { HubPerson } from '@/types/access';
import { PeopleList } from './PeopleList';
import { PersonDecisionPanel } from './PersonDecisionPanel';
import { PersonEditModal } from './PersonEditModal';
import { PersonSummaryPanel } from './PersonSummaryPanel';
import { announcePeopleChanged } from './usePendingPeople';
import { useMe, useNotify, useServices } from '@/stores/hubSelectors';

const FILTERS: readonly PeopleFilter[] = ['pending', 'approved', 'revoked', 'all'];

function matches(person: HubPerson, needle: string): boolean {
  return !needle || `${person.name} ${person.email}`.toLowerCase().includes(needle);
}

export function PeoplePanel(): React.ReactElement {
  const { t } = useTranslation();
  const me = useMe();
  const notify = useNotify();
  const hubServices = useServices();
  const people = useAsync<HubPerson[]>((signal) => fetchPeople(signal), []);
  const [filter, setFilter] = useState<PeopleFilter>('pending');
  const [search, setSearch] = useState<string>('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editing, setEditing] = useState<HubPerson | null>(null);
  const [revoking, setRevoking] = useState<HubPerson | null>(null);
  const [isBusy, setIsBusy] = useState<boolean>(false);

  const all = people.data ?? [];
  const pending = pendingCount(all);
  const shown = filterPeople(all, filter).filter((person) => matches(person, search.trim().toLowerCase()));
  const selected = shown.find((person) => person.kcu_index === selectedId) ?? shown[0] ?? null;
  const currentEmail = me?.email ?? '';
  const fail = (message: string): void => notify(message, 'error');
  const changed = (): void => {
    people.reload();
    announcePeopleChanged();
  };

  const confirmRevoke = (): void => {
    if (!revoking) return;
    setIsBusy(true);
    revokePerson(revoking.kcu_index)
      .then(() => {
        notify(t('ACCESS.REVOKED_OK', { email: revoking.email }), 'success');
        changed();
      })
      .catch((cause: unknown) => fail(cause instanceof ApiError ? cause.message : String(cause)))
      .finally(() => {
        setIsBusy(false);
        setRevoking(null);
      });
  };

  const renderPanel = (person: HubPerson): React.ReactElement => {
    if (person.status === 'approved') {
      return (
        <PersonSummaryPanel
          person={person}
          canRevoke={person.email !== currentEmail && !person.is_env_admin}
          onEdit={setEditing}
          onRevoke={setRevoking}
        />
      );
    }
    return (
      <PersonDecisionPanel
        key={person.kcu_index}
        person={person}
        services={hubServices}
        onReject={setRevoking}
        onError={fail}
        onDone={() => {
          notify(t('UX.PPL_APPROVED_OK', { email: person.email }), 'success');
          changed();
        }}
      />
    );
  };

  return (
    <>
      <div className="hub-people-bar">
        <div className="cp-seg" role="group" aria-label={t('ACCESS.FILTER')}>
          {FILTERS.map((option) => (
            <button key={option} type="button" aria-pressed={filter === option} className={filter === option ? 'is-active' : undefined} onClick={() => setFilter(option)}>
              {t(`ACCESS.FILTER_${option.toUpperCase()}`)}
              {option === 'pending' && pending > 0 ? <span className="hub-nav-badge">{pending}</span> : null}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="cp-input hub-people-search"
          aria-label={t('UX.PPL_SEARCH')}
          placeholder={t('UX.PPL_SEARCH')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {people.isLoading ? <TableSkeleton rows={4} columns="1fr" /> : null}
      {!people.isLoading && people.error ? (
        <EmptyState compact icon="lock" title={t('ACCESS.FORBIDDEN')} body={people.error.message} />
      ) : null}
      {!people.isLoading && !people.error && shown.length === 0 ? (
        <EmptyState compact icon="group_off" title={t(filter === 'pending' ? 'UX.PPL_EMPTY_PENDING' : 'ACCESS.EMPTY')} body={t('ACCESS.EMPTY_BODY')} />
      ) : null}
      {!people.error && shown.length > 0 ? (
        <div className="hub-people-layout">
          <PeopleList people={shown} selectedId={selected?.kcu_index ?? null} onSelect={(person) => setSelectedId(person.kcu_index)} />
          {selected ? renderPanel(selected) : null}
        </div>
      ) : null}

      {editing ? (
        <PersonEditModal
          person={editing}
          services={hubServices}
          isSelf={editing.email === currentEmail}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            notify(t('DOCS.SAVED_OK'), 'success');
            changed();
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
              <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setRevoking(null)}>{t('DOCS.CANCEL')}</button>
              <button type="button" className="cp-btn cp-btn--primary" style={{ marginLeft: 'auto' }} disabled={isBusy} onClick={confirmRevoke}>
                {t(revoking.status === 'pending' ? 'UX.PPL_REJECT' : 'DOCS.REVOKE')}
              </button>
            </>
          }
        >
          <p style={{ fontSize: 12 }}>{t('ACCESS.REVOKE_BODY')}</p>
        </Modal>
      ) : null}
    </>
  );
}
