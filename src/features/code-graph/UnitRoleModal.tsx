/**
 * Corregir a mano el papel de un módulo del código (AC-D5), o volver al que decidió el analizador. Lo puede hacer
 * quien escribe en el servicio o un administrador del hub; si no, el hub lo rechaza y se muestra su mensaje.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { clearUnitRole, setUnitRole } from '@/api/codegraph.api';
import { Modal } from '@/components/common/Modal';
import type { CodeRole, CodeUnit } from '@/types/codegraph';
import { isConfirmReasonValid } from '@/utils/docs';

const ROLES: readonly CodeRole[] = ['domain', 'infra', 'tooling'];

interface UnitRoleModalProps {
  slug: string;
  unit: CodeUnit;
  onClose: () => void;
  /** `true` = se guardó una corrección; `false` = se volvió al papel del analizador. */
  onSaved: (isOverride: boolean) => void;
}

export function UnitRoleModal({ slug, unit, onClose, onSaved }: UnitRoleModalProps): React.ReactElement {
  const { t } = useTranslation();
  const [role, setRole] = useState<CodeRole>(unit.role ?? 'domain');
  const [reason, setReason] = useState<string>(unit.roleOverride?.reason ?? '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const run = (action: Promise<unknown>, isOverride: boolean): void => {
    setIsSaving(true);
    setError('');
    action
      .then(() => onSaved(isOverride))
      .catch((cause: unknown) => {
        setError(cause instanceof ApiError ? cause.message : String(cause));
        setIsSaving(false);
      });
  };

  return (
    <Modal
      size="sm"
      onClose={onClose}
      header={<div className="cg-modal-title">{t('CODEGRAPH.ROLE_EDIT.TITLE', { unit: unit.name })}</div>}
      footer={
        <>
          {unit.roleOverride ? (
            <button type="button" className="cp-btn cp-btn--ghost" disabled={isSaving}
              onClick={() => run(clearUnitRole(slug, unit.name), false)} data-testid="code-role-restore">
              {t('CODEGRAPH.ROLE_EDIT.RESTORE', { role: t(`CODEGRAPH.ROLE.${unit.roleDetected ?? 'domain'}`) })}
            </button>
          ) : null}
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('DOCS.CANCEL')}</button>
          <button type="button" className="cp-btn cp-btn--primary" data-testid="code-role-save"
            disabled={isSaving || !isConfirmReasonValid(reason)}
            onClick={() => run(setUnitRole(slug, unit.name, role, reason.trim()), true)}>
            {t('CODEGRAPH.ROLE_EDIT.SAVE')}
          </button>
        </>
      }
    >
      <div className="cg-role-form">
        <p className="cg-muted">{t('CODEGRAPH.ROLE_EDIT.HELP')}</p>
        <label>
          {t('CODEGRAPH.ROLE_EDIT.ROLE')}
          <select value={role} onChange={(event) => setRole(ROLES.find((option) => option === event.target.value) ?? 'domain')}
            data-testid="code-role-select">
            {ROLES.map((option) => <option key={option} value={option}>{t(`CODEGRAPH.ROLE.${option}`)}</option>)}
          </select>
        </label>
        <label>
          {t('CODEGRAPH.ROLE_EDIT.REASON')}
          <textarea rows={3} value={reason} placeholder={t('CODEGRAPH.ROLE_EDIT.REASON_PLACEHOLDER')}
            onChange={(event) => setReason(event.target.value)} data-testid="code-role-reason" />
        </label>
        {error ? <p className="cg-error" role="alert">{error}</p> : null}
      </div>
    </Modal>
  );
}
