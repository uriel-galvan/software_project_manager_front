import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { MarkdownView } from '@/features/notes/MarkdownView';
import { isDocumented } from '@/hooks/useEndpointMarks';
import { requirementRows } from '@/utils/endpointDoc';
import { EndpointRequirements } from './EndpointRequirements';
import { EndpointSource } from './EndpointSource';
import type { EndpointDetail } from '@/types/api';
import './endpoint-detail.css';

/** El resumen del endpoint trae markdown, pero no resuelve `[[enlaces]]` de notas: se pintan como texto. */
const NO_LINKS: readonly [] = [];
const noteHref = (): string => '#';

interface DocSectionProps {
  endpoint: EndpointDetail;
  repoUrl: string;
}

export function DocSection({ endpoint, repoUrl }: DocSectionProps): React.ReactElement {
  const { t } = useTranslation();
  const documented = isDocumented(endpoint);
  const rows = requirementRows(endpoint.regd3_requires);
  // Sin descripción larga, el resumen hace de «para qué sirve».
  const purpose = endpoint.regd3_description || endpoint.regd3_summary;

  return (
    <div className="epd-layout">
      <div className="cp-card epd-main">
        {documented ? (
          <>
            {purpose ? (
              <section>
                <h2>{t('UX.EPD_PURPOSE')}</h2>
                <div className="hub-doc-text epd-text">
                  <MarkdownView source={purpose} links={NO_LINKS} noteHref={noteHref} />
                </div>
              </section>
            ) : null}
            {endpoint.regd3_use_case ? (
              <section>
                <h2>{t('ENDPOINT.USE_CASE')}</h2>
                <div className="hub-doc-text epd-text">
                  <MarkdownView source={endpoint.regd3_use_case} links={NO_LINKS} noteHref={noteHref} />
                </div>
              </section>
            ) : null}
            {rows.length > 0 ? (
              <section>
                <h2>{t('UX.EPD_REQUIREMENTS')}</h2>
                <EndpointRequirements rows={rows} />
              </section>
            ) : null}
            {rows.length > 0 ? (
              <details className="epd-details">
                <summary>{t('UX.EPD_TECHNICAL')}</summary>
                <pre className="cp-code epd-json">{JSON.stringify(endpoint.regd3_requires, null, 2)}</pre>
              </details>
            ) : null}
          </>
        ) : (
          <section>
            <h2>{t('ENDPOINT.NO_DOCS_TITLE')}</h2>
            <p className="hub-muted epd-text">{t('ENDPOINT.NO_DOCS_BODY')}</p>
            <div className="epd-where">
              <strong>{t('ENDPOINT.NO_DOCS_WHERE')}</strong>
              <span className="cp-code">{endpoint.regd3_operation_id || endpoint.regd3_path_template}</span>
              <span className="hub-muted">{t('ENDPOINT.NO_DOCS_HINT')}</span>
            </div>
            {repoUrl ? (
              <a className="cp-btn cp-btn--primary" href={repoUrl} target="_blank" rel="noreferrer">
                <Icon name="open_in_new" size={14} />
                {t('ENDPOINT.OPEN_REPO')}
              </a>
            ) : null}
          </section>
        )}
      </div>
      <EndpointSource endpoint={endpoint} />
    </div>
  );
}
