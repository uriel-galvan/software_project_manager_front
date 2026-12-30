/** DUMB — la barra de acciones, «A importa N veces a B» con sus nombres en negrita y el resumen (archivos, símbolos, usos). */
import { Trans, useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { shortName, totalUses } from './edgeModel';

interface EdgeHeaderProps {
  detail: EdgeDetail;
  onBack: () => void;
  onCopy: () => void;
}

export function EdgeHeader({ detail, onBack, onCopy }: EdgeHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const { source, target } = detail;
  const uses = totalUses(detail.symbols);
  const summary = [
    `${source} → ${target}`,
    detail.files !== null ? t('UX.EDGE_FILES', { count: detail.files }) : null,
    detail.symbolsTotal > 0 ? t('UX.EDGE_SYMBOL_TOTAL', { count: detail.symbolsTotal }) : null,
    uses > 0 ? t('UX.EDGE_USES', { count: uses }) : null,
  ].filter((part): part is string => part !== null);
  const chips: Array<[string, number | null, string]> = [
    ['UX.EDGE_CHIP_DEFERRED', detail.deferred, 'cg-chip'],
    ['UX.EDGE_CHIP_RELATIONS', detail.relations, 'cg-chip cg-chip--relations'],
    ['UX.EDGE_CHIP_MIGRATIONS', detail.migrations, 'cg-chip cg-chip--migrations'],
  ];
  const shownChips = chips.filter(([, count]) => count);
  return (
    <header className="cg-ehead">
      <div className="cg-ehead-bar">
        <div className="cg-edge-actions">
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onBack} data-testid="edge-back">
            <Icon name="arrow_back" size={18} />
            {t('UX.EDGE_BACK')}
          </button>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onCopy} data-testid="edge-copy">
            <Icon name="link" size={18} />
            {t('UX.EDGE_COPY_LINK')}
          </button>
        </div>
        {detail.detail.commit ? (
          <span className="cg-muted">{t('UX.EDGE_COMMIT', { commit: detail.detail.commit.slice(0, 12) })}</span>
        ) : null}
      </div>
      <h2 className="cg-etitle" data-testid="edge-title">
        {detail.imports === null ? (
          <Trans i18nKey="UX.EDGE_UNKNOWN_IMPORTS" values={{ source: shortName(source), target: shortName(target) }}
            components={{ m: <strong className="cg-etitle-name" /> }} />
        ) : (
          <Trans i18nKey="UX.EDGE_TITLE" count={detail.imports} values={{ source: shortName(source), target: shortName(target) }}
            components={{ m: <strong className="cg-etitle-name" /> }} />
        )}
      </h2>
      <p className="cg-muted cg-esummary">{summary.join(' · ')}</p>
      {shownChips.length > 0 ? (
        <div className="cg-edge-chips">
          {shownChips.map(([key, count, classes]) => <span key={key} className={classes}>{t(key, { count })}</span>)}
        </div>
      ) : null}
    </header>
  );
}
