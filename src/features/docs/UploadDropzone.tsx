/** DUMB — zona para soltar el ZIP (o elegirlo), con su validación y el archivo elegido. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { formatBytes } from '@/utils/docs';

interface UploadDropzoneProps {
  file: File | null;
  isValid: boolean;
  disabled: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onFile: (file: File | null) => void;
  /** Texto que explica qué lleva el ZIP; se despliega bajo la zona. */
  helpText: string;
}

export function UploadDropzone({ file, isValid, disabled, inputRef, onFile, helpText }: UploadDropzoneProps): React.ReactElement {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  return (
    <>
      <div
        className={`hub-dropzone hub-dropzone--zip${isDragging ? ' hub-dropzone--active' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => { event.preventDefault(); setIsDragging(false); if (!disabled) onFile(event.dataTransfer.files[0] || null); }}
      >
        <Icon name="upload_file" size={36} color="var(--cp-primary-500)" />
        <label className="hub-dropzone-pick">
          <span>{t('UX.DROP_ZIP_BEFORE')} <u>{t('UX.DROP_ZIP_PICK')}</u></span>
          <input
            ref={inputRef}
            className="cp-visually-hidden"
            type="file"
            accept=".zip,application/zip"
            aria-label={t('DOCS.FIELD_ZIP')}
            disabled={disabled}
            onChange={(event) => onFile(event.target.files?.[0] || null)}
          />
        </label>
        <span className="hub-muted">{t('UX.DROP_ZIP_ONLY')}</span>
        {file ? (
          <div className="hub-read-actions">
            <span>{file.name} · {formatBytes(file.size)}</span>
            <button type="button" className="cp-btn cp-btn--ghost" disabled={disabled} onClick={() => onFile(null)}>{t('UX.REMOVE_FILE')}</button>
          </div>
        ) : null}
        {file && !isValid ? <p className="field-error" role="alert">{t('UX.ZIP_INVALID')}</p> : null}
      </div>
      <details className="hub-zip-help">
        <summary>{t('UX.ZIP_HELP')}</summary>
        <p>{helpText}</p>
      </details>
    </>
  );
}
