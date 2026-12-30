/** DUMB — «A importa N veces a B, en M archivos», con lo que cuenta cada tipo de dependencia y las acciones de la pantalla. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { EdgeDetail } from '@/types/codeEdgeDetail';

interface EdgeHeaderProps {
  detail: EdgeDetail;
  onBack: () => void;
  onCopy: () => void;
}

export function EdgeHeader({ detail, onBack, onCopy }: EdgeHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const { source, target } = detail;
  const chips: Array<[string, number | null, string]> = [
    ['UX.EDGE_CHIP_DEFERRED', detail.deferred, 'cg-chip'],
    ['UX.EDGE_CHIP_RELATIONS', detail.relations, 'cg-chip cg-chip--relations'],
    ['UX.EDGE_CHIP_MIGRATIONS', detail.migrations, 'cg-chip cg-chip--migrations'],
  ];
  return (
    <header className="cg-edge-head">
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
      <h2 className="cg-edge-title" data-testid="edge-title">
        {detail.imports === null
          ? t('UX.EDGE_UNKNOWN_IMPORTS', { source, target })
          : t('UX.EDGE_TITLE', { count: detail.imports, source, target })}
        {detail.imports !== null && detail.files !== null ? <> {t('UX.EDGE_IN_FILES', { count: detail.files })}</> : null}
      </h2>
      <div className="cg-edge-chips">
        {chips.filter(([, count]) => count).map(([key, count, classes]) => (
          <span key={key} className={classes}>{t(key, { count })}</span>
        ))}
        {detail.back.exists ? <span className="cg-chip cg-chip--cycle">{t('UX.EDGE_CHIP_CYCLE')}</span> : null}
        {detail.detail.commit ? (
          <span className="cg-muted">{t('UX.EDGE_COMMIT', { commit: detail.detail.commit.slice(0, 12) })}</span>
        ) : null}
      </div>
    </header>
  );
}
