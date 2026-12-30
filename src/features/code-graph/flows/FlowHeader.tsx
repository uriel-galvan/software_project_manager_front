/** DUMB — la operación, su descripción (y de dónde sale), el aviso de alcance y los botones para copiar el flujo. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { FlowDetail } from '@/types/codeFlow';

interface FlowHeaderProps {
  flow: FlowDetail;
  onCopyText: () => void;
  onCopyWithCode: () => void;
}

export function FlowHeader({ flow, onCopyText, onCopyWithCode }: FlowHeaderProps): React.ReactElement {
  const { t } = useTranslation();
  const [method, ...route] = flow.operation.split(' ');
  return (
    <header className="cg-flow-head">
      <div className="cg-heading">
        <h2 className="cp-code"><span className="cg-method">{method}</span> {route.join(' ')}</h2>
        <div className="cg-actions">
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onCopyText}><Icon name="content_copy" size={16} />{t('UX.FLOW_COPY_TEXT')}</button>
          <button type="button" className="cp-btn cp-btn--ghost" onClick={onCopyWithCode}><Icon name="code" size={16} />{t('UX.FLOW_COPY_CODE')}</button>
        </div>
      </div>
      <p>
        {flow.description || <span className="cg-muted">{t('UX.FLOW_NO_DESCRIPTION')}</span>}
        {flow.descriptionSource ? <span className="cg-muted"> · {t(flow.descriptionSource === 'note' ? 'UX.FLOW_DESC_NOTE' : 'UX.FLOW_DESC_DOC')}</span> : null}
      </p>
      <p className="cg-notice" role="note" data-testid="flow-disclaimer">{t('UX.FLOW_DISCLAIMER')}</p>
    </header>
  );
}
