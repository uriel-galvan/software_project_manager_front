/** DUMB — el extremo de una arista: un módulo, otro servicio del hub o el grupo «sin módulo». */
import { useTranslation } from 'react-i18next';
import type { EdgeNode } from '@/types/datamodel';
import { describeNode } from '@/utils/datamodelSignals';

export function NodeText({ node }: { node: EdgeNode }): React.ReactElement {
  const { t } = useTranslation();
  const label = describeNode(node);
  if (label.type === 'module') return <span>{label.name}</span>;
  if (label.type === 'service') {
    return <span>{t('DATAMODEL.EXTERNAL_SERVICE')} <span className="cp-code">{label.slug}</span></span>;
  }
  return <em>{t('DATAMODEL.NO_MODULE')}</em>;
}
