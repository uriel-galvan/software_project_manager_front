/** DUMB — asigna o quita el módulo de un modelo. Sin permiso se muestra deshabilitado y con la razón. */
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import type { ApiError } from '@/api/client';
import type { ModuleRef } from '@/types/datamodel';

interface AssignModuleControlProps {
  label: string;
  current: ModuleRef | null;
  options: readonly ModuleRef[];
  canAssign: boolean;
  isRunning: boolean;
  error: ApiError | null;
  /** `null` deja el modelo sin módulo. */
  onAssign: (moduleKey: string | null) => void;
}

export function AssignModuleControl(props: AssignModuleControlProps): React.ReactElement {
  const { t } = useTranslation();
  const id = useId();
  const [selected, setSelected] = useState<string>(props.current?.key ?? '');
  const unchanged = selected === (props.current?.key ?? '');
  const disabled = !props.canAssign || props.isRunning;

  return (
    <div className="dm-assign">
      <label htmlFor={`${id}-module`}>{t('DATAMODEL.ASSIGN_LABEL')}</label>
      <select
        id={`${id}-module`}
        className="cp-select"
        value={selected}
        disabled={disabled}
        aria-describedby={props.canAssign ? undefined : `${id}-reason`}
        onChange={(event) => setSelected(event.target.value)}
      >
        <option value="">{t('DATAMODEL.NO_MODULE')}</option>
        {props.options.map((module) => (
          <option key={module.key} value={module.key}>{module.name}</option>
        ))}
      </select>
      <button
        type="button"
        className="cp-btn cp-btn--primary"
        disabled={disabled || unchanged}
        aria-describedby={props.canAssign ? undefined : `${id}-reason`}
        onClick={() => props.onAssign(selected === '' ? null : selected)}
      >
        {props.isRunning ? t('DATAMODEL.ASSIGNING') : t('DATAMODEL.ASSIGN_ACTION')}
      </button>
      {props.canAssign ? null : <span id={`${id}-reason`} className="dm-muted">{t('DATAMODEL.ASSIGN_NO_PERMISSION')}</span>}
      {props.error ? <ApiErrorBanner error={props.error} /> : null}
    </div>
  );
}
