/**
 * DUMB — los grupos de módulos que se usan mucho entre sí: cuánto se separan (modularidad), cada grupo con sus
 * módulos, y los módulos que quedaron sueltos o fuera del cálculo.
 */
import { useTranslation } from 'react-i18next';
import type { CodeCommunities } from '@/types/codeCommunities';
import { modularityStrength } from '@/utils/codeCommunities';
import { exactNumber } from '@/utils/format';

interface CommunityGroupsProps {
  communities: CodeCommunities;
  selected: string | null;
  onSelectUnit: (unit: string) => void;
}

interface UnitButtonsProps {
  units: string[];
  selected: string | null;
  onSelectUnit: (unit: string) => void;
}

function UnitButtons({ units, selected, onSelectUnit }: UnitButtonsProps): React.ReactElement {
  return (
    <ul className="cg-cycles">
      {units.map((unit) => (
        <li key={unit}>
          <button
            type="button"
            className={`cg-chip cg-chip--unit cp-code${unit === selected ? ' is-active' : ''}`}
            aria-pressed={unit === selected}
            onClick={() => onSelectUnit(unit)}
          >
            {unit}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function CommunityGroups({ communities, selected, onSelectUnit }: CommunityGroupsProps): React.ReactElement {
  const { t } = useTranslation();
  const strength = modularityStrength(communities.modularity);
  return (
    <section className="cp-card cg-panel" aria-label={t('CODEGRAPH.GROUPS.TITLE')} data-testid="code-groups">
      <div className="cg-heading">
        <h2>{t('CODEGRAPH.GROUPS.TITLE')}</h2>
        <span className={`cg-chip cg-chip--strength-${strength}`} data-testid="code-groups-modularity">
          {t('CODEGRAPH.GROUPS.MODULARITY', { value: communities.modularity.toFixed(2) })}
          {' · '}
          {t(`CODEGRAPH.GROUPS.STRENGTH.${strength.toUpperCase()}`)}
        </span>
      </div>
      <p className="cg-muted">
        {t(communities.scope === 'all' ? 'CODEGRAPH.GROUPS.HELP_ALL' : 'CODEGRAPH.GROUPS.HELP')}
      </p>
      <ol className="cg-groups">
        {communities.groups.map((group) => (
          <li key={group.id} className="cg-group" data-testid={`code-group-${group.id}`}>
            <div className="cg-neighbour-head">
              <h3>{t('CODEGRAPH.GROUPS.GROUP', { id: group.id })}</h3>
              <span className="cg-chip">{t('CODEGRAPH.GROUPS.MODULES', { count: group.modules.length })}</span>
              <span className="cg-chip">{t('CODEGRAPH.GROUPS.LINES', { value: exactNumber(group.lines) })}</span>
              <span className="cg-chip">{t('CODEGRAPH.GROUPS.MODELS', { count: group.models })}</span>
            </div>
            <UnitButtons units={group.modules} selected={selected} onSelectUnit={onSelectUnit} />
          </li>
        ))}
      </ol>
      {communities.isolated.length > 0 ? (
        <div className="cg-column" data-testid="code-groups-isolated">
          <h3>{t('CODEGRAPH.GROUPS.ISOLATED', { count: communities.isolated.length })}</h3>
          <UnitButtons units={communities.isolated} selected={selected} onSelectUnit={onSelectUnit} />
        </div>
      ) : null}
      {communities.excluded.length > 0 ? (
        <details>
          <summary className="cg-muted">{t('CODEGRAPH.GROUPS.EXCLUDED', { count: communities.excluded.length })}</summary>
          <UnitButtons units={communities.excluded} selected={selected} onSelectUnit={onSelectUnit} />
        </details>
      ) : null}
    </section>
  );
}
