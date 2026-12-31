/** DUMB — el panel bajo el diagrama de dependencias: cómo se conectan los endpoints de lo que se tocó. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Environment } from '@/types/api';
import { EndpointPeek } from './EndpointPeek';
import { LinkSection } from './LinkSection';
import { selectionFilters, type LinkSelection } from './linkSelection';

interface LinkPanelProps {
  slug: string;
  name: string;
  environment: Environment;
  windowDays: number;
  selection: LinkSelection;
  serviceName: (slug: string) => string;
  onOpenEndpoint: (service: string, endpointId: number) => void;
  onOpenService: (slug: string) => void;
  onClose: () => void;
}

export function LinkPanel(props: LinkPanelProps): React.ReactElement {
  const { t } = useTranslation();
  const { selection } = props;
  const [peek, setPeek] = useState<{ service: string; id: number } | null>(null);
  const other = selection.kind === 'center' ? null : selection.slug;
  const otherName = other ? props.serviceName(other) : '';
  const title = selection.kind === 'in'
    ? t('UX.LINK_TITLE_IN', { other: otherName, name: props.name })
    : selection.kind === 'out'
      ? t('UX.LINK_TITLE_OUT', { name: props.name, other: otherName })
      : t('UX.LINK_TITLE_CENTER', { name: props.name });

  return (
    <div className="cp-card svc-card ld-panel">
      <header className="ld-head">
        <h2>{title}</h2>
        <div className="ld-actions">
          {other ? <button type="button" className="hub-link-button" onClick={() => props.onOpenService(other)}>{t('UX.LINK_OPEN_SERVICE', { name: otherName })}</button> : null}
          <button type="button" className="cp-btn" onClick={props.onClose}>{t('UX.LINK_CLOSE')}</button>
        </div>
      </header>
      <p className="hub-muted">{t('UX.LINK_HINT')}</p>
      {selectionFilters(selection, props.slug).map((filter) => (
        <LinkSection
          key={`${filter.source ?? '*'}>${filter.target ?? '*'}`}
          slug={props.slug} environment={props.environment} windowDays={props.windowDays}
          title={filter.titleKey ? t(filter.titleKey, { name: props.name }) : ''}
          source={filter.source} target={filter.target} isGeneral={filter.isGeneral ?? false}
          serviceName={props.serviceName} onOpenEndpoint={(service, id) => setPeek({ service, id })}
        />
      ))}
      {peek ? (
        <EndpointPeek service={peek.service} serviceName={props.serviceName(peek.service)} endpointId={peek.id}
          onOpen={() => props.onOpenEndpoint(peek.service, peek.id)} onClose={() => setPeek(null)} />
      ) : null}
    </div>
  );
}
