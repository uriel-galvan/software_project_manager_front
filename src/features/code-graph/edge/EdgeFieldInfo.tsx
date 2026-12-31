/** SMART — la descripción de un campo según el modelo relacional del hub (el `help_text` de Django y sus rasgos). */
import { useTranslation } from 'react-i18next';
import { fetchModelDetail } from '@/api/datamodel.api';
import { useAsync } from '@/hooks/useAsync';
import type { ModelField } from '@/types/datamodel';
import { ApiError } from '@/api/client';

interface EdgeFieldInfoProps {
  slug: string;
  /** Etiqueta completa del modelo dueño del campo (`app.Modelo`). */
  modelLabel: string;
  field: string;
  onClose: () => void;
}

function Traits({ field }: { field: ModelField }): React.ReactElement {
  const { t } = useTranslation();
  const items: Array<[string, string]> = [
    [t('UX.EDGE_FIELD_TYPE'), field.base ?? field.type],
    [t('UX.EDGE_FIELD_COLUMN'), field.db_column ?? '—'],
    [t('UX.EDGE_TRAIT_NULLABLE'), t(field.null ? 'UX.EDGE_TRAIT_NULL' : 'UX.EDGE_TRAIT_REQUIRED')],
    [t('UX.EDGE_FIELD_DEFAULT'), field.default ?? '—'],
  ];
  if (field.max_length !== null) items.push([t('UX.EDGE_FIELD_MAX'), String(field.max_length)]);
  if (field.unique) items.push([t('UX.EDGE_FIELD_UNIQUE'), t('UX.EDGE_FIELD_YES')]);
  if (field.index) items.push([t('UX.EDGE_FIELD_INDEX'), t('UX.EDGE_FIELD_YES')]);
  return (
    <dl className="cg-rfield-traits">
      {items.map(([name, value]) => (<div key={name}><dt>{name}</dt><dd className="cp-code">{value}</dd></div>))}
    </dl>
  );
}

export function EdgeFieldInfo({ slug, modelLabel, field, onClose }: EdgeFieldInfoProps): React.ReactElement {
  const { t } = useTranslation();
  const state = useAsync((signal) => fetchModelDetail(slug, modelLabel, signal), [slug, modelLabel]);
  const found = state.data?.fields.find((candidate) => candidate.name === field) ?? null;
  const isMissing = state.error instanceof ApiError && state.error.status === 404;
  let body: React.ReactElement;
  if (state.isLoading) body = <p className="cg-muted" role="status">{t('UX.EDGE_FIELD_LOADING')}</p>;
  else if (isMissing || (state.data && !found)) body = <p className="cg-muted">{t('UX.EDGE_FIELD_NOT_FOUND')}</p>;
  else if (state.error || !found) body = <p className="cg-muted" role="alert">{t('UX.EDGE_FIELD_ERROR')}</p>;
  else {
    body = (
      <>
        <p className={found.help ? 'cg-rfield-help' : 'cg-muted'}>{found.help || t('UX.EDGE_FIELD_NO_HELP')}</p>
        <Traits field={found} />
        {state.data?.doc ? <p className="cg-muted"><strong>{state.data.name}:</strong> {state.data.doc}</p> : null}
      </>
    );
  }
  return (
    <aside className="cg-rfield" aria-live="polite" data-testid="edge-field-info">
      <header>
        <h4 className="cp-code">{`${modelLabel}.${field}`}</h4>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('UX.EDGE_FIELD_CLOSE')}</button>
      </header>
      {body}
    </aside>
  );
}
