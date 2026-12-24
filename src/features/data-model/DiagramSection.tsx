/** DUMB — el diagrama del hub, su markdown como texto preformateado y el botón de descarga del `.md`. */
import { useTranslation } from 'react-i18next';
import { ErrorState } from '@/components/common/ErrorState';
import { Skeleton } from '@/components/common/Skeleton';
import type { ThemeMode } from '@/types/ui';
import type { DataMarkdown } from './useDataMarkdown';
import { downloadMarkdown } from './downloadMarkdown';
import { MermaidDiagram } from './MermaidDiagram';

interface DiagramSectionProps {
  title: string;
  markdown: DataMarkdown;
  fileName: string;
  theme: ThemeMode;
}

export function DiagramSection({ title, markdown, fileName, theme }: DiagramSectionProps): React.ReactElement {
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
      {markdown.error ? (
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
