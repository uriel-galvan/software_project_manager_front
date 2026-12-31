import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import { Modal } from '@/components/common/Modal';
import { ServiceFilter } from '@/components/common/ServiceFilter';
import type { Environment } from '@/types/api';
import { SearchResultGroups } from './SearchResultGroups';
import { useSearch } from './useSearch';
import './search.css';
import { useHubView } from '@/stores/hubSelectors';

const LIMIT = 8;

interface SearchPaletteProps {
  environment: Environment;
  onClose: () => void;
  onOpenService: (slug: string) => void;
  onOpenEndpoint: (slug: string, endpointId: number) => void;
  onOpenGuide: (slug: string, guideSlug: string) => void;
}

export function SearchPalette({ environment, onClose, onOpenService, onOpenEndpoint, onOpenGuide }: SearchPaletteProps): React.ReactElement {
  const { t } = useTranslation();
  const { rows } = useHubView();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [service, setService] = useState('');
  const search = useSearch(query, { environment, rows, service, limit: LIMIT });

  return (
    <Modal size="lg" align="top" bare onClose={onClose} initialFocusRef={input}
      ariaLabel={t('SEARCH.TITLE')}
      header={
        <>
          <Icon name="search" size={16} color="var(--cp-text-secondary)" />
          <input ref={input} className="cp-input search-query" type="search" value={query} maxLength={300}
            placeholder={t('SEARCH.PLACEHOLDER')} aria-label={t('SEARCH.PLACEHOLDER')}
            onChange={(event) => setQuery(event.target.value)} />
        </>
      }
      footer={
        <>
          <span className="search-footer" aria-live="polite">
            {query.trim() && !search.isLoading ? t('SEARCH.RESULTS', { count: search.count }) : t('SEARCH.HINT')}
          </span>
          <span className="search-footer search-environment">{t('SEARCH.FOOTER', { env: environment })}</span>
        </>
      }
    >
      <div className="search-filter"><ServiceFilter services={rows} value={service} onChange={setService} /></div>
      <div className="search-results" aria-busy={Boolean(query.trim()) && search.isLoading}>
        <SearchResultGroups search={search} onOpenService={onOpenService} onOpenEndpoint={onOpenEndpoint} onOpenGuide={onOpenGuide} />
      </div>
    </Modal>
  );
}
