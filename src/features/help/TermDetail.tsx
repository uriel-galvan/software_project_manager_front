/** SMART — carga el término elegido y lo muestra con el mismo formato de lectura que las notas técnicas. */
import { useTranslation } from 'react-i18next';
import { fetchNote } from '@/api/notes.api';
import { NoteReader } from '@/features/notes/NoteReader';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import { useEnvironment } from '@/stores/hubSelectors';

interface TermDetailProps {
  slug: string;
  onSelect: (slug: string) => void;
}

export function TermDetail({ slug, onSelect }: TermDetailProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const request = useAsync((signal) => fetchNote(slug, signal), [slug, environment]);
  const noteHash = (target: string): string => `#${routeToHash({ screen: 'note', env: environment, noteSlug: target })}`;
  if (request.isLoading) return <article className="gl-detail"><p className="hub-muted" role="status">{t('UX.GLOSSARY_BIZ_LOADING')}</p></article>;
  if (request.error || !request.data) return <article className="gl-detail"><p className="hub-muted" role="alert">{t('UX.GLOSSARY_BIZ_ERROR')}</p></article>;
  return <NoteReader note={request.data} noteHref={noteHash} onOpenNote={onSelect} testId="glossary-detail" />;
}
