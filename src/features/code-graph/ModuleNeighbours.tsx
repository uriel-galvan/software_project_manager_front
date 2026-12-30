/**
 * DUMB — un módulo al centro: a la izquierda quién depende de él, a la derecha de quién depende él. Al cambiar de
 * módulo se desplaza hasta quedar a la vista: se suele elegir desde el diagrama, que está más abajo.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeUnit } from '@/types/codegraph';
import { countTotal, externalRelations, type Neighbours } from '@/utils/codeGraph';
import { exactNumber } from '@/utils/format';
import { NeighbourList } from './NeighbourList';
import { SampleList } from './SampleList';
import { UnitExtras } from './UnitExtras';

interface ModuleNeighboursProps {
  unit: CodeUnit;
  neighbours: Neighbours;
  onSelectUnit: (unit: string) => void;
  /** Abre el detalle de una dependencia (origen, destino). */
  onOpenEdge?: (source: string, target: string) => void;
  onClose: () => void;
  /** Abre la corrección manual del papel (AC-D5); sin él no se ofrece (grafo sin papeles). */
  onEditRole?: () => void;
}

export function ModuleNeighbours({
  unit, neighbours, onSelectUnit, onOpenEdge, onClose, onEditRole,
}: ModuleNeighboursProps): React.ReactElement {
  const { t } = useTranslation();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  }, [unit.name]);
  const facts: ReadonlyArray<[string, number]> = [
    ['CODEGRAPH.UNIT.FILES', unit.files],
    ['CODEGRAPH.UNIT.LINES', unit.lines],
    ['CODEGRAPH.UNIT.TEST_FILES', unit.testFiles],
    ['CODEGRAPH.UNIT.MODELS', unit.models],
    ['CODEGRAPH.UNIT.EXTERNAL', externalRelations(unit)],
    ['CODEGRAPH.UNIT.UNRESOLVED', unit.unresolvedRelations],
    ...(unit.unresolvedHidden ? [['CODEGRAPH.UNIT.UNRESOLVED_HIDDEN', countTotal(unit.unresolvedHidden)] as [string, number]] : []),
  ];

  return (
    <section ref={panel} className="cp-card cg-panel cg-scroll-target"
      aria-label={t('CODEGRAPH.NEIGHBOURS.TITLE', { unit: unit.name })} data-testid="code-neighbours">
      <div className="cg-heading">
        <h2>{t('CODEGRAPH.NEIGHBOURS.TITLE', { unit: unit.name })}</h2>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('CODEGRAPH.NEIGHBOURS.CLOSE')}</button>
      </div>
      <p className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.HELP')}</p>
      <div className="cg-neighbours">
        <NeighbourList
          title={t('CODEGRAPH.NEIGHBOURS.INCOMING', { count: neighbours.incoming.length })}
          emptyText={t('CODEGRAPH.NEIGHBOURS.NO_INCOMING')}
          neighbours={neighbours.incoming}
          testId="code-incoming"
          selected={unit.name}
          direction="incoming"
          onSelectUnit={onSelectUnit}
          {...(onOpenEdge ? { onOpenEdge } : {})}
        />
        <div className="cg-center">
          <strong className="cp-code">{unit.name}</strong>
          <span className="cg-muted">
            {unit.kind === 'subpackage'
              ? t('CODEGRAPH.UNIT.SUBPACKAGE_OF', { app: unit.app })
              : unit.isApp ? t('CODEGRAPH.UNIT.IS_APP', { label: unit.label }) : t('CODEGRAPH.UNIT.NOT_APP')}
          </span>
          {unit.subpackages.length > 0 ? (
            <span className="cg-muted" data-testid="code-unit-subpackages">
              {t('CODEGRAPH.UNIT.SUBPACKAGES', { list: unit.subpackages.join(', ') })}
            </span>
          ) : null}
          {unit.role ? (
            <span className={`cg-chip cg-chip--role-${unit.role}`} data-testid="code-unit-role"
              title={t('CODEGRAPH.ROLE_REASON', { reason: unit.roleReason ?? '' })}>
              {t(`CODEGRAPH.ROLE.${unit.role}`)}
            </span>
          ) : null}
          {unit.roleDetected ? (
            <span className="cg-muted" data-testid="code-unit-role-detected"
              title={t('CODEGRAPH.ROLE_EDIT.BY', { by: unit.roleOverride?.by ?? '', reason: unit.roleOverride?.reason ?? '' })}>
              {t('CODEGRAPH.ROLE_EDIT.DETECTED', { role: t(`CODEGRAPH.ROLE.${unit.roleDetected}`) })}
            </span>
          ) : null}
          {onEditRole && unit.role ? (
            <button type="button" className="cp-btn cp-btn--ghost" onClick={onEditRole} data-testid="code-role-edit">
              {t('CODEGRAPH.ROLE_EDIT.OPEN')}
            </button>
          ) : null}
          <dl>
            {facts.map(([key, value]) => (
              <div key={key} style={{ display: 'contents' }}>
                <dt>{t(key)}</dt>
                <dd>{exactNumber(value)}</dd>
              </div>
            ))}
          </dl>
          {unit.unresolvedSamples.length > 0 ? (
            <details>
              <summary className="cg-muted">{t('CODEGRAPH.UNIT.UNRESOLVED_WHERE')}</summary>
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
        <NeighbourList
          title={t('CODEGRAPH.NEIGHBOURS.OUTGOING', { count: neighbours.outgoing.length })}
          emptyText={t('CODEGRAPH.NEIGHBOURS.NO_OUTGOING')}
          neighbours={neighbours.outgoing}
          testId="code-outgoing"
          selected={unit.name}
          direction="outgoing"
          onSelectUnit={onSelectUnit}
          {...(onOpenEdge ? { onOpenEdge } : {})}
        />
      </div>
    </section>
  );
}
