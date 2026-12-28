/** DUMB — «Documentación»: las guías de uso del servicio o sus notas técnicas, a elegir. */
import { useTranslation } from 'react-i18next';
import { ServiceGuides } from '@/features/guides/ServiceGuides';
import { NotesPage } from '@/features/notes/NotesPage';
import type { Environment } from '@/types/api';
import type { ServiceSystemRef } from '@/types/systems';
import type { DocsSection } from './serviceTabs';

interface ServiceDocsTabProps {
  slug: string;
  env: Environment;
  system: ServiceSystemRef | null;
  section: DocsSection;
  onChangeSection: (section: DocsSection) => void;
}

const SECTIONS: readonly { section: DocsSection; labelKey: string }[] = [
  { section: 'guides', labelKey: 'UX.MANUALS' },
  { section: 'notes', labelKey: 'UX.TECHNICAL_NOTES' },
];

export function ServiceDocsTab({ slug, env, system, section, onChangeSection }: ServiceDocsTabProps): React.ReactElement {
  const { t } = useTranslation();
  return (
    <div className="svc-body">
      <div className="svc-selector">
        <span>{t('UX.SVC_DOCS_SHOW')}</span>
        <div className="cp-seg">
          {SECTIONS.map((item) => (
            <button key={item.section} type="button" aria-pressed={section === item.section} onClick={() => onChangeSection(item.section)}>
              {t(item.labelKey)}
            </button>
          ))}
        </div>
      </div>
      {section === 'guides' ? (
        <ServiceGuides service={slug} env={env} system={system} />
      ) : (
        <NotesPage env={env} initialService={slug} isServiceLocked />
      )}
    </div>
  );
}
