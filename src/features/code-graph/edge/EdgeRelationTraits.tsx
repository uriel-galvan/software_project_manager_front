/** DUMB — la ficha de cada relación del diagrama: tipo, qué pasa al borrar, si admite nulos y cómo se llega desde el otro lado. */
import { useTranslation } from 'react-i18next';
import type { DiagramLink, RelationTraits } from './relationDiagram';

interface EdgeRelationTraitsProps {
  links: readonly DiagramLink[];
  /** `Modelo.campo` elegido, o `null`. */
  selected: string | null;
  onSelect: (key: string, modelLabel: string | null, field: string) => void;
}

const DASH = '—';

function nullableLabel(traits: RelationTraits, t: (key: string) => string): string {
  if (traits.isNullable === null) return DASH;
  return t(traits.isNullable ? 'UX.EDGE_TRAIT_NULL' : 'UX.EDGE_TRAIT_REQUIRED');
}

export function EdgeRelationTraits({ links, selected, onSelect }: EdgeRelationTraitsProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <table className="cg-rd-table" data-testid="edge-relation-traits">
      <thead>
        <tr>
          <th scope="col">{t('UX.EDGE_TRAIT_FIELD')}</th>
          <th scope="col">{t('UX.EDGE_TRAIT_KIND')}</th>
          <th scope="col">{t('UX.EDGE_TRAIT_ON_DELETE')}</th>
          <th scope="col">{t('UX.EDGE_TRAIT_NULLABLE')}</th>
          <th scope="col">{t('UX.EDGE_TRAIT_RELATED')}</th>
        </tr>
      </thead>
      <tbody>
        {links.flatMap((link) => link.relations.map((traits) => (
          <tr key={`${link.from}.${traits.field}>${link.to}`}>
            <td>
              <button type="button" className="cp-code cg-rd-field" aria-pressed={selected === `${link.from}.${traits.field}`}
                title={t('UX.EDGE_FIELD_OPEN')} onClick={() => onSelect(`${link.from}.${traits.field}`, traits.modelLabel, traits.field)}>
                {`${link.from}.${traits.field} → ${link.to}`}
              </button>
            </td>
            <td>{traits.kind ? t(`UX.EDGE_KIND_${traits.kind.toUpperCase()}`, { defaultValue: traits.kind }) : DASH}</td>
            <td className="cp-code">{traits.onDelete ?? DASH}</td>
            <td>{nullableLabel(traits, t)}</td>
            <td className="cp-code">{traits.relatedName ?? DASH}</td>
          </tr>
        )))}
      </tbody>
    </table>
  );
}
