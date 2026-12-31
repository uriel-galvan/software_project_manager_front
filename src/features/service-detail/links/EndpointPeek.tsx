/**
 * SMART — panel chico dentro del lienzo con la primera sección de la documentación de un endpoint (para qué sirve) y un botón
 * para abrir su ficha completa. Se abre al tocar un endpoint del diagrama; no navega solo.
 */
import { Panel } from '@xyflow/react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchEndpoint } from '@/api/registry.api';
import { ApiErrorBanner } from '@/components/common/ApiErrorBanner';
import { Icon } from '@/components/common/Icon';
import { MethodBadge } from '@/components/common/MethodBadge';
import { MarkdownView } from '@/features/notes/MarkdownView';
import { useCachedAsync } from '@/hooks/useCachedAsync';
import './links.css';

const NO_LINKS: readonly [] = [];
const noteHref = (): string => '#';

interface EndpointPeekProps {
  service: string;
  serviceName: string;
  endpointId: number;
  onOpen: () => void;
  onClose: () => void;
}

export function EndpointPeek({ service, serviceName, endpointId, onOpen, onClose }: EndpointPeekProps): React.ReactElement {
  const { t } = useTranslation();
  const endpoint = useCachedAsync(`${service}/peek/${endpointId}`, (signal) => fetchEndpoint(endpointId, signal));
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const detail = endpoint.data;
  const purpose = detail ? (detail.regd3_description || detail.regd3_summary) : '';

  return (
    <Panel position="top-right" className="ld-peek nopan nowheel nodrag" aria-label={t('UX.PEEK_ARIA')}>
      <header className="ld-peek-head">
        <span className="hub-muted">{serviceName}</span>
        <button type="button" className="cp-btn cp-btn--icon cp-btn--ghost" aria-label={t('UX.LINK_CLOSE')} onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      </header>
      {detail ? (
        <div className="ld-route">
          <MethodBadge method={detail.regd3_method} />
          <span className="cp-code ld-peek-path">{detail.regd3_path_template}</span>
        </div>
      ) : null}
      <div className="ld-peek-body">
        {endpoint.isLoading && !detail ? <p className="hub-muted" role="status">{t('UX.PEEK_LOADING')}</p> : null}
        {endpoint.error ? <ApiErrorBanner error={endpoint.error} /> : null}
        {detail && purpose ? (
          <section>
            <h3>{t('UX.EPD_PURPOSE')}</h3>
            <div className="hub-doc-text"><MarkdownView source={purpose} links={NO_LINKS} noteHref={noteHref} /></div>
          </section>
        ) : null}
        {detail && !purpose ? <p className="hub-muted">{t('UX.PEEK_NO_DOCS')}</p> : null}
      </div>
      <footer className="ld-peek-foot">
        <button type="button" className="cp-btn cp-btn--primary" onClick={onOpen}>
          <Icon name="open_in_new" size={14} />{t('UX.PEEK_OPEN')}
        </button>
      </footer>
    </Panel>
  );
}
