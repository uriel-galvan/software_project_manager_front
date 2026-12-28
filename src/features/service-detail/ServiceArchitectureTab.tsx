/** DUMB — «Arquitectura»: el código del servicio, o su modelo de datos (que tiene pantalla propia). */
import { useTranslation } from 'react-i18next';
import { CodeGraphTab } from '@/features/code-graph/CodeGraphTab';

interface ServiceArchitectureTabProps {
  slug: string;
  /** Abre el modelo de datos del servicio. */
  onOpenData: () => void;
}

export function ServiceArchitectureTab({ slug, onOpenData }: ServiceArchitectureTabProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="svc-body">
      <div className="svc-selector">
        <span>{t('UX.SVC_ARCH_SHOW')}</span>
        <div className="cp-seg">
          <button type="button" aria-pressed>{t('CODEGRAPH.TAB')}</button>
          <button type="button" aria-pressed={false} onClick={onOpenData}>{t('DATAMODEL.TAB')}</button>
        </div>
      </div>
      <CodeGraphTab slug={slug} />
    </div>
  );
}
