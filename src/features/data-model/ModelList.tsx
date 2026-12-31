/** DUMB — los modelos del servicio agrupados por módulo; «sin módulo» se muestra, no se descarta. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ModelSummary } from '@/types/datamodel';
import { groupModelsByModule } from '@/utils/datamodel';

interface ModelListProps {
  models: readonly ModelSummary[];
  selected: string | null;
  onSelect: (label: string) => void;
  /** Hay un filtro activo: se abren todos los grupos para que se vea lo que coincide. */
  isFiltering?: boolean;
}

/** Con más modelos que esto, los grupos arrancan cerrados y sus filas no se dibujan hasta abrirlos. */
const COLLAPSE_ABOVE = 30;
/** Filas que se dibujan por tramo dentro de un grupo grande. */
const PAGE_SIZE = 50;

export function ModelList({ models, selected, onSelect, isFiltering = false }: ModelListProps): React.ReactElement {
  const { t } = useTranslation();
  const groups = groupModelsByModule(models);
  const keyOf = (group: (typeof groups)[number]): string => group.module?.key ?? '__none__';
  const startsOpen = isFiltering || models.length <= COLLAPSE_ABOVE;
  // Lo que la persona abrió o cerró a mano gana sobre el estado de arranque.
  const [overrides, setOverrides] = useState<Readonly<Record<string, boolean>>>({});
  const [shown, setShown] = useState<Readonly<Record<string, number>>>({});
  if (models.length === 0) return <p className="dm-muted">{t('DATAMODEL.NO_MODELS_MATCH')}</p>;
  const isOpen = (group: (typeof groups)[number]): boolean =>
    overrides[keyOf(group)] ?? (startsOpen || group.models.some((model) => model.label === selected));
  const setAll = (open: boolean): void => setOverrides(Object.fromEntries(groups.map((group) => [keyOf(group), open])));
  return (
    <div className="dm-groups dm-wb-list">
      {models.length > COLLAPSE_ABOVE ? (
        <div className="dm-groups-actions">
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setAll(true)}>{t('UX.MODELS_EXPAND_ALL')}</button>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={() => setAll(false)}>{t('UX.MODELS_COLLAPSE_ALL')}</button>
        </div>
      ) : null}
      {groups.map((group) => {
        const open = isOpen(group);
        const name = group.module?.name ?? t('DATAMODEL.NO_MODULE');
        const limit = shown[keyOf(group)] ?? PAGE_SIZE;
        const visible = group.models.slice(0, limit);
        return (
        <section key={keyOf(group)} aria-label={name}>
          <h3>
            <button type="button" className="hub-group-toggle" aria-expanded={open}
              aria-label={t('UX.MODELS_TOGGLE_GROUP', { group: name })}
              onClick={() => setOverrides((current) => ({ ...current, [keyOf(group)]: !open }))}>
              <span aria-hidden="true">{open ? '▾' : '▸'}</span>
              {group.module ? group.module.name : <em>{t('DATAMODEL.NO_MODULE')}</em>}{' '}
              <span className="cp-tag">{group.models.length}</span>
            </button>
          </h3>
          {open ? (<>
          <ul className="dm-mlist">
            {visible.map((model) => (
              <li key={model.label}>
                <button type="button" className="dm-mitem" aria-pressed={model.label === selected} onClick={() => onSelect(model.label)}>
                  <span className="cp-code dm-mitem-name">{model.label}</span>
                  <span className="dm-muted dm-mitem-meta">
                    {t('DATAMODEL.FIELD_COUNT', { count: model.field_count })} ·{' '}
                    {model.endpoint_count === undefined
                      ? <span className="cp-code">{model.table ?? '—'}</span>
                      : t('DATAMODEL.ENDPOINT_COUNT', { count: model.endpoint_count })}
                    {model.in_code ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.RETIRED')}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {group.models.length > limit ? (
            <button type="button" className="cp-btn cp-btn--ghost"
              onClick={() => setShown((current) => ({ ...current, [keyOf(group)]: limit + PAGE_SIZE }))}>
              {t('UX.MODELS_SHOW_MORE', { count: Math.min(PAGE_SIZE, group.models.length - limit) })}
            </button>
          ) : null}
          </>) : null}
        </section>
        );
      })}
    </div>
  );
}
