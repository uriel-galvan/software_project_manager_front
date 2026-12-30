/**
 * DUMB — un módulo al centro: a la izquierda quién depende de él (tarjetas), a la derecha de quién depende él (tabla).
 * Al cambiar de módulo se desplaza hasta quedar a la vista: se suele elegir desde el diagrama, que está más abajo.
 */
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { CodeUnit } from '@/types/codegraph';
import type { Neighbours } from '@/utils/codeGraph';
import { IncomingCards } from './IncomingCards';
import { OutgoingTable } from './OutgoingTable';
import { UnitCard } from './UnitCard';
import './neighbours.css';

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
  const edgeProps = onOpenEdge ? { onOpenEdge } : {};

  return (
    <section ref={panel} className="cp-card cg-panel cg-scroll-target"
      aria-label={t('CODEGRAPH.NEIGHBOURS.TITLE', { unit: unit.name })} data-testid="code-neighbours">
      <div className="cg-heading">
        <div>
          <h2>{t('UX.NEIGHBOURS_OF')} <span className="cp-code">{unit.name}</span></h2>
          <p className="cg-muted">{t('CODEGRAPH.NEIGHBOURS.HELP')}</p>
        </div>
        <button type="button" className="cp-btn cp-btn--ghost" onClick={onClose}>{t('CODEGRAPH.NEIGHBOURS.CLOSE')}</button>
      </div>
      <div className="cg-neighbours">
        <IncomingCards neighbours={neighbours.incoming} selected={unit.name} onSelectUnit={onSelectUnit} {...edgeProps} />
        <UnitCard unit={unit} {...(onEditRole ? { onEditRole } : {})} />
        <OutgoingTable neighbours={neighbours.outgoing} selected={unit.name} onSelectUnit={onSelectUnit} {...edgeProps} />
      </div>
    </section>
  );
}
