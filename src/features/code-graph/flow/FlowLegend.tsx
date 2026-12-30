/** DUMB — qué significan las líneas y los colores del mapa de módulos. */
import { useTranslation } from 'react-i18next';

export function FlowLegend(): React.ReactElement {
  const { t } = useTranslation();
  return (
    <ul className="cg-legend">
      <li><span className="cg-line cg-line--edge" />{t('CODEGRAPH.MATRIX.LEGEND_EDGE')}</li>
      <li><span className="cg-line cg-line--cycle" />{t('CODEGRAPH.DIAGRAM.LEGEND_CYCLE')}</li>
      <li><span className="cg-line cg-line--deferred" />{t('CODEGRAPH.MATRIX.LEGEND_DEFERRED')}</li>
      <li>{t('CODEGRAPH.DIAGRAM.LEGEND_WIDTH')}</li>
    </ul>
  );
}
