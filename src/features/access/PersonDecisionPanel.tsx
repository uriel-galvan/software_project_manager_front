/** SMART — decidir el acceso de quien está pendiente o fue revocada: nivel por servicio y aprobar o no. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { approvePerson, updatePerson } from '@/api/access.api';
import { ApiError } from '@/api/client';
import type { ServiceSummary } from '@/types/api';
import type { HubPerson } from '@/types/access';
import { LevelsHelp } from './LevelsHelp';
import { PersonServiceLevels } from './PersonServiceLevels';
import { isLevelChoice, LEVEL_CHOICES, toLevels, type LevelChoices } from './personLevels';

interface PersonDecisionPanelProps {
  person: HubPerson;
  services: readonly ServiceSummary[];
  onDone: (person: HubPerson) => void;
  onReject: (person: HubPerson) => void;
  onError: (message: string) => void;
}

export function PersonDecisionPanel({ person, services, onDone, onReject, onError }: PersonDecisionPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const [choices, setChoices] = useState<LevelChoices>({});
  const [isBusy, setIsBusy] = useState<boolean>(false);
  const isPending = person.status === 'pending';
  const name = person.name && person.name !== person.email ? person.name : person.email;

  const applyAll = (value: string): void => {
    if (!isLevelChoice(value)) return;
    setChoices(Object.fromEntries(services.map((service) => [service.reg_slug, value])));
  };

  const decide = (): void => {
    setIsBusy(true);
    const levels = toLevels(choices);
    // El hub aprueba y asigna en dos pasos; la persona queda aprobada aunque falle el segundo.
    approvePerson(person.kcu_index)
      .then((approved) => (Object.keys(levels).length > 0 ? updatePerson(person.kcu_index, { levels }) : approved))
      .then(onDone)
      .catch((cause: unknown) => onError(cause instanceof ApiError ? cause.message : String(cause)))
      .finally(() => setIsBusy(false));
  };

  return (
    <section className="cp-card hub-people-panel" aria-label={t(isPending ? 'UX.PPL_APPROVE_TITLE' : 'UX.PPL_REACTIVATE_TITLE', { name })}>
      <div className="hub-people-panel-body">
        <h2>{t(isPending ? 'UX.PPL_APPROVE_TITLE' : 'UX.PPL_REACTIVATE_TITLE', { name })}</h2>
        <p className="hub-muted">{person.email}</p>
        <LevelsHelp />
        <label className="hub-people-all">
          <span>{t('UX.PPL_APPLY_ALL')}</span>
          <select className="cp-select" defaultValue="" onChange={(event) => applyAll(event.target.value)}>
            <option value="" disabled>{t('UX.PPL_APPLY_ALL_PICK')}</option>
            {LEVEL_CHOICES.map((choice) => (
              <option key={choice} value={choice}>{t(`ACCESS.LEVEL.${choice}`)}</option>
            ))}
          </select>
        </label>
        <PersonServiceLevels
          services={[...services]}
          choices={choices}
          hideHint
          onChange={(slug, choice) => setChoices((current) => ({ ...current, [slug]: choice }))}
        />
      </div>
      <div className="hub-people-panel-foot">
        {isPending ? (
          <button type="button" className="cp-btn cp-btn--ghost" disabled={isBusy} onClick={() => onReject(person)}>
            {t('UX.PPL_REJECT')}
          </button>
        ) : null}
        <button type="button" className="cp-btn cp-btn--primary" style={{ marginLeft: 'auto' }} disabled={isBusy} onClick={decide}>
          {t(isPending ? 'UX.PPL_APPROVE' : 'UX.PPL_REACTIVATE')}
        </button>
      </div>
    </section>
  );
}
