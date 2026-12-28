/** DUMB — qué hacer con la documentación que el servicio ya tiene: dos tarjetas con su consecuencia dicha en claro. */
import { useTranslation } from 'react-i18next';
import type { UploadMode } from '@/types/api';

interface UploadModeChoiceProps {
  mode: UploadMode;
  disabled: boolean;
  onChange: (mode: UploadMode) => void;
}

const OPTIONS: readonly { mode: UploadMode; title: string; body: string; note: string }[] = [
  { mode: 'merge', title: 'DOCS.MODE_MERGE', body: 'UX.UPLOAD_MERGE_BODY', note: 'UX.UPLOAD_MERGE_NOTE' },
  { mode: 'replace', title: 'DOCS.MODE_REPLACE', body: 'UX.UPLOAD_REPLACE_BODY', note: 'UX.UPLOAD_REPLACE_NOTE' },
];

export function UploadModeChoice({ mode, disabled, onChange }: UploadModeChoiceProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="hub-mode-choice" role="radiogroup" aria-label={t('DOCS.FIELD_MODE')}>
      {OPTIONS.map((option) => (
        <label key={option.mode} className={`hub-mode-card${mode === option.mode ? ' hub-mode-card--on' : ''}`}>
          <input type="radio" name="upload-mode" checked={mode === option.mode} disabled={disabled} onChange={() => onChange(option.mode)} />
          <span className="hub-mode-text">
            <strong>{t(option.title)}</strong>
            <span>{t(option.body)}</span>
            <span className={`hub-mode-note hub-mode-note--${option.mode}`}>{t(option.note)}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
