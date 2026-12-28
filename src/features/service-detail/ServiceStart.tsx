/** DUMB — «Para empezar a usarlo»: los cuatro lugares a donde sigue quien llega a un servicio nuevo. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { ServiceTab } from './serviceTabs';

interface ServiceStartProps {
  onOpenTab: (tab: ServiceTab) => void;
}

const LINKS: readonly { tab: ServiceTab; icon: string; key: string }[] = [
  { tab: 'endpoints', icon: 'api', key: 'ENDPOINTS' },
  { tab: 'dependencies', icon: 'hub', key: 'DEPENDENCIES' },
  { tab: 'docs', icon: 'menu_book', key: 'DOCS' },
  { tab: 'architecture', icon: 'account_tree', key: 'ARCHITECTURE' },
];

export function ServiceStart({ onOpenTab }: ServiceStartProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card svc-card" aria-label={t('UX.SVC_START')}>
      <h2>{t('UX.SVC_START')}</h2>
      <ul className="svc-start">
        {LINKS.map((link) => (
          <li key={link.key}>
            <button type="button" onClick={() => onOpenTab(link.tab)}>
              <Icon name={link.icon} size={18} color="var(--cp-primary-500)" />
              <span>
                <strong>{t(`UX.SVC_START_${link.key}`)}</strong>
                <span className="hub-muted">{t(`UX.SVC_START_${link.key}_BODY`)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
