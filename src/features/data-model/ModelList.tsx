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
    <div className="dm-groups">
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
          <div className="dm-scroll">
            <table className="dm-table">
              <thead>
                <tr>
                  <th scope="col">{t('DATAMODEL.MODEL')}</th>
                  <th scope="col">{t('DATAMODEL.TABLE')}</th>
                  <th scope="col">{t('DATAMODEL.KIND_HEADER')}</th>
                  <th scope="col" className="cp-num">{t('DATAMODEL.FIELDS')}</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((model) => (
                  <tr key={model.label} className={model.label === selected ? 'dm-row--selected' : undefined}>
                    <td>
                      <button
                        type="button"
                        className="dm-link cp-code"
                        aria-pressed={model.label === selected}
                        onClick={() => onSelect(model.label)}
                      >
                        {model.label}
                      </button>
                      {model.in_code ? null : <span className="cp-tag dm-scope dm-scope--unresolved">{t('DATAMODEL.RETIRED')}</span>}
                    </td>
                    <td className="cp-code">{model.table ?? '—'}</td>
                    <td>{t(`DATAMODEL.KIND.${model.kind}`)}</td>
                    <td className="cp-num">{model.field_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
