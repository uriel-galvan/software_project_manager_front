import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { Modal } from '@/components/common/Modal';
import { useMutation } from '@/hooks/useMutation';
import type { TemplateDefinition, TemplateSaved } from '@/types/guides';
import { parseTemplateJson } from '@/utils/templateDefinition';

interface TemplateDraft {
  slug: string;
  name: string;
  description: string;
  definition: TemplateDefinition;
}

export function TemplateForm({ title, definition, save, onClose, onSaved }: {
  title: string;
  definition?: TemplateDefinition;
  save: (draft: TemplateDraft) => Promise<TemplateSaved>;
  onClose: () => void;
  onSaved: (result: TemplateSaved) => void;
}): React.ReactElement {
  const { t } = useTranslation();
  const id = useId();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [json, setJson] = useState(() => JSON.stringify(definition ?? {
    secciones: [{ id: 'objetivo', titulo: t('TEMPLATES.EXAMPLE_TITLE'), bloques_permitidos: ['texto'], obligatoria: true }],
  }, null, 2));
  const initialJson = useRef(json);
  const [parseError, setParseError] = useState('');
  const mutation = useMutation(save);
  const creating = definition === undefined;
  const canSave = !mutation.isRunning && (!creating || Boolean(name.trim() && slug.trim()));

  const close = (): void => {
    const dirty = Boolean(name || slug || description || json !== initialJson.current);
    if (!mutation.isRunning && (!dirty || window.confirm(t('UX.DISCARD_CHANGES')))) onClose();
  };

  return (
    <Modal size="lg" header={<strong>{title}</strong>} ariaLabel={title} onClose={close}
      footer={
        <>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={close} disabled={mutation.isRunning}>{t('DOCS.CANCEL')}</button>
          <button type="submit" form={id} className="cp-btn cp-btn--primary" disabled={!canSave}>{title}</button>
        </>
      }>
      <form id={id} className="template-form" onSubmit={async (event) => {
        event.preventDefault();
        if (!canSave) return;
        mutation.reset();
        const parsed = parseTemplateJson(json);
        if (!parsed.definition) {
          setParseError(parsed.error);
          return;
        }
        setParseError('');
        const result = await mutation.run({ slug: slug.trim(), name: name.trim(), description: description.trim(),
          definition: parsed.definition });
        if (result) onSaved(result);
      }}>
        <fieldset disabled={mutation.isRunning}>
          {creating ? (
            <>
              <label>{t('TEMPLATES.NAME')}
                <input className="cp-input" required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label>{t('TEMPLATES.SLUG')}
                <input className="cp-input cp-code" required maxLength={80} value={slug} onChange={(event) => setSlug(event.target.value)} />
              </label>
              <label>{t('TEMPLATES.DESCRIPTION')}
                <textarea className="cp-input" rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
              </label>
            </>
          ) : null}
          <label>
            {t('TEMPLATES.DEFINITION')}
            <textarea className="cp-input cp-code template-json" rows={12} value={json} spellCheck={false}
              aria-invalid={Boolean(parseError || mutation.error?.details.length)}
              onChange={(event) => {
                setJson(event.target.value);
                setParseError('');
                mutation.reset();
              }} />
          </label>
        </fieldset>
        {parseError ? <p className="cp-banner cp-banner--error" role="alert">{t(`TEMPLATES.PARSE.${parseError}`)}</p> : null}
        {mutation.error ? <ApiErrorBanner error={mutation.error} /> : null}
      </form>
    </Modal>
  );
}
