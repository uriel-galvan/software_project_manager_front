/** DUMB — «Ver: Código | Datos» de Arquitectura, para poder volver al código desde las pantallas de datos. */
import { useTranslation } from 'react-i18next';

interface ArchitectureViewSwitchProps {
  onOpenCode: () => void;
}

export function ArchitectureViewSwitch({ onOpenCode }: ArchitectureViewSwitchProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="dm-view-switch">
      <span>{t('UX.SVC_ARCH_SHOW')}</span>
      <div className="cp-seg">
        <button type="button" aria-pressed={false} onClick={onOpenCode}>{t('CODEGRAPH.TAB')}</button>
        <button type="button" aria-pressed>{t('DATAMODEL.TAB')}</button>
      </div>
    </div>
  );
}
