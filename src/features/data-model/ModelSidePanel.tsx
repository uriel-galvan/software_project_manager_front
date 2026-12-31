/** SMART — la ficha de un modelo del diagrama, al lado: tabla, descripción, campos con su `help_text`, relaciones y restricciones. */
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { fetchModelDetail } from '@/api/datamodel.api';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import type { ModelDetail, ModelField } from '@/types/datamodel';

interface ModelSidePanelProps {
  slug: string;
  label: string;
  onClose: () => void;
  onSelect: (label: string) => void;
}

function badges(field: ModelField, isForeign: boolean): string[] {
  return [field.pk ? 'PK' : '', isForeign ? 'FK' : '', field.unique && !field.pk ? 'UK' : '', field.index ? 'INDEX' : ''].filter(Boolean);
}

function Fields({ model }: { model: ModelDetail }): React.ReactElement {
  const { t } = useTranslation();
  const foreign = new Set(model.relations.filter((relation) => relation.kind !== 'm2m').map((relation) => relation.field));
  return (
    <section aria-label={t('UX.ERD_SIDE_FIELDS')}>
      <h4>{t('UX.ERD_SIDE_FIELDS', { total: model.fields.length })}</h4>
      <ul className="dm-side-fields">
        {model.fields.map((field) => (
          <li key={field.name}>
            <span className="cp-code dm-side-fname">{field.name}</span>
            <span className="dm-side-ftype">{field.base ?? field.type}{field.null ? ' · null' : ''}</span>
            {badges(field, foreign.has(field.name)).map((badge) => <span key={badge} className="dm-side-badge">{badge}</span>)}
            <span className={field.help ? 'dm-side-help' : 'dm-side-help dm-muted'}>{field.help || t('UX.ERD_SIDE_NO_HELP')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Relations({ model, onSelect }: { model: ModelDetail; onSelect: (label: string) => void }): React.ReactElement | null {
  const { t } = useTranslation();
  if (model.relations.length === 0 && model.incoming_relations.length === 0) return null;
  return (
    <section aria-label={t('UX.ERD_SIDE_RELATIONS')}>
      <h4>{t('UX.ERD_SIDE_RELATIONS')}</h4>
      <ul className="dm-side-rels">
        {model.relations.map((relation) => (
          <li key={`o:${relation.field}`}>
            <span className="cp-code">{relation.field}</span> →{' '}
            {relation.to ? <button type="button" className="dm-side-link cp-code" onClick={() => onSelect(relation.to ?? '')}>{relation.to}</button> : '—'}
            <span className="dm-muted"> {relation.kind}{relation.on_delete ? ` · ${relation.on_delete}` : ''}</span>
          </li>
        ))}
        {model.incoming_relations.map((relation) => (
          <li key={`i:${relation.source}.${relation.field}`}>
            <button type="button" className="dm-side-link cp-code" onClick={() => onSelect(relation.source)}>{relation.source}</button>
            <span className="cp-code">.{relation.field}</span> → <span className="dm-muted">{t('UX.ERD_SIDE_INCOMING')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ModelSidePanel({ slug, label, onClose, onSelect }: ModelSidePanelProps): React.ReactElement {
  const { t } = useTranslation();
  const state = useCachedAsync(`${slug}/model/${label}`, (signal) => fetchModelDetail(slug, label, signal));
  const model = state.data;
  let body: React.ReactElement;
  if (state.isLoading) body = <p className="dm-muted" role="status">{t('UX.ERD_SIDE_LOADING')}</p>;
  else if (state.error instanceof ApiError && state.error.status === 404) body = <p className="dm-muted">{t('UX.ERD_SIDE_NOT_FOUND')}</p>;
  else if (state.error || !model) body = <p className="dm-muted" role="alert">{t('UX.ERD_SIDE_ERROR')}</p>;
  else {
    body = (
      <>
        <dl className="dm-side-meta">
          <div><dt>{t('UX.ERD_SIDE_TABLE')}</dt><dd className="cp-code">{model.table ?? '—'}</dd></div>
          <div><dt>{t('UX.ERD_SIDE_KIND')}</dt><dd>{model.kind}</dd></div>
          <div><dt>{t('UX.ERD_SIDE_MODULE')}</dt><dd>{model.module?.name ?? '—'}</dd></div>
          <div><dt>{t('UX.ERD_SIDE_SOURCE')}</dt><dd className="cp-code">{`${model.source.file}:${model.source.start}`}</dd></div>
        </dl>
        {model.doc ? <p className="dm-side-doc">{model.doc}</p> : null}
        <Fields model={model} />
        <Relations model={model} onSelect={onSelect} />
        {model.constraints.length > 0 ? (
          <section aria-label={t('UX.ERD_SIDE_CONSTRAINTS')}>
            <h4>{t('UX.ERD_SIDE_CONSTRAINTS')}</h4>
            <ul className="dm-side-rels">
              {model.constraints.map((constraint) => (
                <li key={`${constraint.kind}:${constraint.name}`}>
                  <span className="dm-muted">{constraint.kind}</span> <span className="cp-code">{constraint.fields.join(', ') || constraint.name}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </>
    );
  }
  return (
    <aside className="dm-side" aria-label={t('UX.ERD_SIDE_ARIA', { model: label })} data-testid="model-side-panel">
      <header>
        <h3 className="cp-code">{label}</h3>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('UX.EDGE_FIELD_CLOSE')}</button>
      </header>
      {body}
    </aside>
  );
}
