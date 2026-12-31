/** Alta, edición y baja de un sistema desde la ficha de uno de sus servicios. */
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createSystem, deleteSystem, updateSystem } from '@/api/systems.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { Modal } from '@/components/common/Modal';
import { useMutation } from '@/hooks/useMutation';
import type { ServiceDetail } from '@/types/api';
import type { SystemMemberInput, SystemRole } from '@/types/systems';
import { useHubLoading, useServices } from '@/stores/hubSelectors';

const ROLES: readonly SystemRole[] = ['backend', 'frontend', 'other'];
const SLUG_PATTERN = /^[-a-zA-Z0-9_]+$/;

interface Props {
  service: ServiceDetail;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function initialMembers(service: ServiceDetail): SystemMemberInput[] {
  const system = service.system;
  if (!system) return [{ service: service.reg_slug, role: 'other' }];
  return [{ service: service.reg_slug, role: system.role },
    ...system.members.map(({ service: slug, role }) => ({ service: slug, role }))];
}

function sameMembers(a: readonly SystemMemberInput[], b: readonly SystemMemberInput[]): boolean {
  return a.length === b.length && a.every((item) => b.some((other) => other.service === item.service && other.role === item.role));
}

export function ServiceSystemForm({ service, onClose, onSaved }: Props): React.ReactElement {
  const { t } = useTranslation();
  const services = useServices();
  const isLoading = useHubLoading();
  const id = useId();
  const system = service.system ?? null;
  const original = initialMembers(service);
  const [name, setName] = useState(system?.name ?? service.reg_name ?? service.reg_slug);
  const [slug, setSlug] = useState(service.reg_slug);
  const [members, setMembers] = useState<SystemMemberInput[]>(original);
  const [candidate, setCandidate] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const save = useMutation(async () => {
    if (system) return updateSystem(system.slug, { name: name.trim(), members });
    return createSystem({ slug, name: name.trim(), members });
  });
  const remove = useMutation(deleteSystem);
  const busy = save.isRunning || remove.isRunning;
  const taken = new Set(members.map((member) => member.service));
  const options = services.filter(({ reg_slug }) => !taken.has(reg_slug))
    .sort((a, b) => (a.reg_name || a.reg_slug).localeCompare(b.reg_name || b.reg_slug));
  const nameOf = (value: string): string => services.find(({ reg_slug }) => reg_slug === value)?.reg_name || value;
  const valid = name.trim().length > 0 && (system !== null || SLUG_PATTERN.test(slug));
  const dirty = !system || name.trim() !== system.name || !sameMembers(members, original);
  const label = t(system ? 'SYSTEM_GROUP.EDIT' : 'SYSTEM_GROUP.CREATE');
  const close = (): void => { if (!busy) onClose(); };
  const setRole = (target: string, role: SystemRole): void =>
    setMembers(members.map((member) => (member.service === target ? { ...member, role } : member)));

  return (
    <Modal header={<strong>{label}</strong>} ariaLabel={label} onClose={close}
      footer={(
        <>
          {system ? (
            <button type="button" className="cp-btn cp-btn--ghost" disabled={busy}
              onClick={() => setConfirmingDelete(true)}>{t('SYSTEM_GROUP.DISSOLVE')}</button>
          ) : null}
          <button type="button" className="cp-btn cp-btn--ghost" onClick={close} disabled={busy}>{t('DOCS.CANCEL')}</button>
          <button type="submit" form={id} className="cp-btn cp-btn--primary" disabled={!valid || !dirty || busy}>
            {t('SYSTEM_GROUP.SAVE')}
          </button>
        </>
      )}>
      <form id={id} className="service-system-form" onSubmit={async (event) => {
        event.preventDefault();
        if (!valid || !dirty || busy) return;
        if (await save.run()) onSaved(t(system ? 'SYSTEM_GROUP.UPDATED' : 'SYSTEM_GROUP.CREATED'));
      }}>
        <label>
          {t('SYSTEM_GROUP.NAME')}
          <input className="cp-input" value={name} maxLength={120} disabled={busy}
            onChange={(event) => setName(event.target.value)} />
        </label>
        {system ? null : (
          <label>
            {t('SYSTEM_GROUP.SLUG')}
            <input className="cp-input" value={slug} maxLength={80} disabled={busy}
              aria-invalid={!SLUG_PATTERN.test(slug)} onChange={(event) => setSlug(event.target.value.trim())} />
          </label>
        )}
        <fieldset disabled={busy}>
          <legend>{t('SYSTEM_GROUP.MEMBERS')}</legend>
          <ul className="service-system-edit-members">
            {members.map((member) => (
              <li key={member.service}>
                <span>{nameOf(member.service)}</span>
                <select className="cp-select" aria-label={t('SYSTEM_GROUP.ROLE_OF', { name: nameOf(member.service) })}
                  value={member.role} onChange={(event) => {
                    const value = event.target.value;
                    setRole(member.service, ROLES.find((role) => role === value) ?? 'other');
                  }}>
                  {ROLES.map((role) => <option key={role} value={role}>{t(`SYSTEM_GROUP.ROLE.${role}`)}</option>)}
                </select>
                {member.service === service.reg_slug ? null : (
                  <button type="button" className="cp-btn cp-btn--ghost"
                    onClick={() => setMembers(members.filter((item) => item.service !== member.service))}>
                    {t('SYSTEM_GROUP.REMOVE', { name: nameOf(member.service) })}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="service-system-add">
            <select className="cp-select" aria-label={t('SYSTEM_GROUP.ADD_LABEL')} value={candidate}
              disabled={!options.length} onChange={(event) => setCandidate(event.target.value)}>
              <option value="">{t(isLoading ? 'FRONTEND.LOADING_SERVICES' : 'SYSTEM_GROUP.CHOOSE_SERVICE')}</option>
              {options.map(({ reg_slug, reg_name }) => (
                <option key={reg_slug} value={reg_slug}>{reg_name ? `${reg_name} (${reg_slug})` : reg_slug}</option>
              ))}
            </select>
            <button type="button" className="cp-btn cp-btn--ghost" disabled={!candidate}
              onClick={() => {
                if (!options.some(({ reg_slug }) => reg_slug === candidate)) return;
                setMembers([...members, { service: candidate, role: 'other' }]);
                setCandidate('');
              }}>{t('SYSTEM_GROUP.ADD')}</button>
          </div>
        </fieldset>
        {confirmingDelete && system ? (
          <div role="alert" className="service-system-confirm">
            <p>{t('SYSTEM_GROUP.DISSOLVE_CONFIRM', { name: system.name })}</p>
            <button type="button" className="cp-btn cp-btn--ghost" disabled={busy}
              onClick={() => setConfirmingDelete(false)}>{t('DOCS.CANCEL')}</button>
            <button type="button" className="cp-btn cp-btn--primary" disabled={busy}
              onClick={async () => {
                if ((await remove.run(system.slug)) !== null) onSaved(t('SYSTEM_GROUP.DISSOLVED'));
              }}>{t('SYSTEM_GROUP.DISSOLVE_YES')}</button>
          </div>
        ) : null}
        {save.error ? <ApiErrorBanner error={save.error} /> : null}
        {remove.error ? <ApiErrorBanner error={remove.error} /> : null}
      </form>
    </Modal>
  );
}
