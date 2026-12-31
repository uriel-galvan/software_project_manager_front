/** DUMB — dibuja un diagrama Mermaid; si no se puede, muestra su texto preformateado y avisa. */
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/common/Skeleton';
import { useMermaidSvg } from './useMermaidSvg';

/** El recuadro de contenido es claro en ambos temas, así que el diagrama también. */
const DIAGRAM_THEME = 'light';

interface MermaidDiagramProps {
  /** El texto del diagrama tal como lo devolvió el hub: solo Mermaid lo interpreta. */
  source: string;
  /** Descripción accesible del diagrama. */
  label: string;
}

export function MermaidDiagram({ source, label }: MermaidDiagramProps): React.ReactElement {
  const { t } = useTranslation();
  const state = useMermaidSvg(source, DIAGRAM_THEME);

  if (state.status === 'loading') {
    return (
      <div className="dm-diagram-state" role="status">
        <span>{t('DATAMODEL.DIAGRAM_LOADING')}</span>
        <Skeleton height={120} />
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="dm-diagram-state" role="alert">
        <p className="dm-error">{t('DATAMODEL.DIAGRAM_ERROR')}</p>
        <pre className="dm-pre">{source}</pre>
      </div>
    );
  }
  // El SVG lo produjo Mermaid con `securityLevel: 'strict'` a partir del texto del hub; es lo único que se
  // inserta como HTML. El texto crudo del hub se muestra siempre como texto (arriba), nunca como HTML.
  return <div className="dm-diagram" role="img" aria-label={label} dangerouslySetInnerHTML={{ __html: state.svg }} />;
}
