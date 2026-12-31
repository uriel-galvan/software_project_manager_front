/** DUMB — el diagrama del hub, su markdown como texto preformateado y el botón de descarga del `.md`. */
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import type { ThemeMode } from '@/types/ui';
import type { DataMarkdown } from './useDataMarkdown';
import { lazy, Suspense } from 'react';
import type { Environment } from '@/types/api';
import type { ModuleEdge } from '@/types/datamodel';
import type { ErdInput } from './ModelErdFlow';
import { downloadMarkdown } from './downloadMarkdown';
import { MermaidDiagram } from './MermaidDiagram';

interface DiagramSectionProps {
  title: string;
  markdown: DataMarkdown;
  fileName: string;
  theme: ThemeMode;
  /** Las aristas entre módulos: con ellas el diagrama se dibuja con React Flow; sin ellas, el Mermaid del hub. */
  edges?: readonly ModuleEdge[] | null;
  /** Los modelos de un módulo con sus campos y relaciones: se dibujan como tarjetas (diagrama ER). */
  erd?: ErdInput | null;
  /** Para abrir lo que hay detrás de una flecha del mapa. */
  slug?: string;
  environment?: string;
}

const ModuleMapFlow = lazy(() => import('./ModuleMapFlow'));
const ModelErdFlow = lazy(() => import('./ModelErdFlow'));

export function DiagramSection({ title, markdown, fileName, theme, edges, erd, slug, environment }: DiagramSectionProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card dm-panel" aria-label={title}>
      <div className="dm-heading">
        <h2>{title}</h2>
        <button
          type="button"
          className="cp-btn cp-btn--ghost"
          disabled={markdown.markdown === null}
          onClick={() => markdown.markdown !== null && downloadMarkdown(markdown.markdown, fileName)}
        >
          {t('DATAMODEL.DOWNLOAD_MD')}
        </button>
      </div>
      {erd && erd.models.length > 0 ? (
        <Suspense fallback={<Skeleton height={160} />}>
          <ModelErdFlow {...erd} slug={slug ?? ''} />
        </Suspense>
      ) : edges && edges.length > 0 ? (
        <Suspense fallback={<Skeleton height={160} />}>
          <ModuleMapFlow edges={edges} slug={slug ?? ''} environment={(environment ?? 'dev') as Environment} />
        </Suspense>
      ) : markdown.error ? (
        <ErrorState error={markdown.error} onRetry={markdown.reload} />
      ) : markdown.markdown === null ? (
        <Skeleton height={160} />
      ) : markdown.diagram === null ? (
        <p className="dm-muted">{t('DATAMODEL.NO_DIAGRAM')}</p>
      ) : (
        <MermaidDiagram source={markdown.diagram} theme={theme} label={title} />
      )}
      {markdown.markdown !== null ? (
        <details className="dm-markdown">
          <summary>{t('DATAMODEL.SHOW_MARKDOWN')}</summary>
          <pre className="dm-pre">{markdown.text}</pre>
        </details>
      ) : null}
    </section>
  );
}
