/** DUMB — la tarjeta oscura del centro: el módulo elegido, su papel, sus cifras y lo que no se pudo resolver. */
import { useTranslation } from 'react-i18next';
import type { CodeUnit } from '@/types/codegraph';
import { countTotal, externalRelations } from '@/utils/codeGraph';
import { exactNumber } from '@/utils/format';
import { SampleList } from './SampleList';
import { UnitExtras } from './UnitExtras';

interface UnitCardProps {
  unit: CodeUnit;
  /** Abre la corrección manual del papel; sin él no se ofrece (grafo sin papeles). */
  onEditRole?: () => void;
}

export function UnitCard({ unit, onEditRole }: UnitCardProps): React.ReactElement {
  const { t } = useTranslation();
  const tiles: ReadonlyArray<[string, number]> = [
    ['CODEGRAPH.UNIT.FILES', unit.files],
    ['CODEGRAPH.UNIT.LINES', unit.lines],
    ['CODEGRAPH.UNIT.TEST_FILES', unit.testFiles],
    ['CODEGRAPH.UNIT.MODELS', unit.models],
  ];
  const hiddenUnresolved = unit.unresolvedHidden ? countTotal(unit.unresolvedHidden) : 0;
  const rows: ReadonlyArray<[string, number, boolean]> = [
    ['CODEGRAPH.UNIT.EXTERNAL', externalRelations(unit), false],
    ['CODEGRAPH.UNIT.UNRESOLVED', unit.unresolvedRelations, unit.unresolvedRelations > 0],
    ...(unit.unresolvedHidden ? [['CODEGRAPH.UNIT.UNRESOLVED_HIDDEN', hiddenUnresolved, hiddenUnresolved > 0] as [string, number, boolean]] : []),
  ];
  return (
    <div className="cg-ucard cg-center">
      <strong className="cp-code cg-ucard-name">{unit.name}</strong>
      <span className="cg-ucard-sub">
        {unit.kind === 'subpackage'
          ? t('CODEGRAPH.UNIT.SUBPACKAGE_OF', { app: unit.app })
          : unit.isApp ? t('CODEGRAPH.UNIT.IS_APP', { label: unit.label }) : t('CODEGRAPH.UNIT.NOT_APP')}
      </span>
      {unit.subpackages.length > 0 ? (
        <span className="cg-ucard-sub" data-testid="code-unit-subpackages">{t('CODEGRAPH.UNIT.SUBPACKAGES', { list: unit.subpackages.join(', ') })}</span>
      ) : null}
      <div className="cg-ucard-role">
        {unit.role ? (
          <span className={`cg-chip cg-chip--role-${unit.role}`} data-testid="code-unit-role"
            title={t('CODEGRAPH.ROLE_REASON', { reason: unit.roleReason ?? '' })}>{t(`CODEGRAPH.ROLE.${unit.role}`)}</span>
        ) : null}
        {onEditRole && unit.role ? (
          <button type="button" className="cg-ucard-btn" onClick={onEditRole} data-testid="code-role-edit">{t('CODEGRAPH.ROLE_EDIT.OPEN')}</button>
        ) : null}
      </div>
      {unit.roleDetected ? (
        <span className="cg-ucard-sub" data-testid="code-unit-role-detected"
          title={t('CODEGRAPH.ROLE_EDIT.BY', { by: unit.roleOverride?.by ?? '', reason: unit.roleOverride?.reason ?? '' })}>
          {t('CODEGRAPH.ROLE_EDIT.DETECTED', { role: t(`CODEGRAPH.ROLE.${unit.roleDetected}`) })}
        </span>
      ) : null}
      <dl className="cg-ucard-tiles">
        {tiles.map(([key, value]) => (
          <div key={key} className="cg-ucard-tile">
            <dd>{exactNumber(value)}</dd>
            <dt>{t(key)}</dt>
          </div>
        ))}
      </dl>
      <dl className="cg-ucard-rows">
        {rows.map(([key, value, isWarning]) => (
          <div key={key} className={isWarning ? 'is-warning' : undefined}>
            <dt>{t(key)}</dt>
            <dd>{exactNumber(value)}</dd>
          </div>
        ))}
      </dl>
      <div className="cg-ucard-more">
        {unit.unresolvedSamples.length > 0 ? (
          <details>
            <summary>{t('CODEGRAPH.UNIT.UNRESOLVED_WHERE')}</summary>
            <SampleList samples={unit.unresolvedSamples} />
          </details>
        ) : null}
        <UnitExtras unit={unit} />
        {Object.keys(unit.external).length > 0 ? (
          <ul className="cg-samples cp-code">
            {Object.entries(unit.external).map(([target, count]) => <li key={target}>{target} × {count}</li>)}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
