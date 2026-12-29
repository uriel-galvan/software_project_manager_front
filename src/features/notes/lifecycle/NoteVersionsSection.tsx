/** SMART — las versiones del texto de una nota (fase G) y el diff de la elegida contra la de hoy. */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchNoteVersionDiff, fetchNoteVersions } from '@/api/notes.api';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { defaultCompareVersion } from '@/utils/noteLifecycle';
import { NoteVersionDiff } from './NoteVersionDiff';
import { NoteVersionTable } from './NoteVersionTable';

interface NoteVersionsSectionProps {
  slug: string;
  /** Cambia cuando la nota cambia (p. ej. `updated_at`): vuelve a pedir las versiones. */
  refreshKey: string;
  canRestore: boolean;
  onRestore: (version: number) => void;
}

export function NoteVersionsSection({ slug, refreshKey, canRestore, onRestore }: NoteVersionsSectionProps): React.ReactElement | null {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<number | null>(null);
  const versions = useAsync((signal) => fetchNoteVersions(slug, signal), [slug, refreshKey]);
  const current = versions.data?.current ?? null;
  const selected = chosen !== null && chosen !== current ? chosen : defaultCompareVersion(current);
  const diff = useAsync(
    (signal) => (selected !== null ? fetchNoteVersionDiff(slug, selected, null, signal) : Promise.resolve(null)),
    [slug, selected, refreshKey],
  );

  if (versions.error) return <ErrorState error={versions.error} onRetry={versions.reload} />;
  if (!versions.data) return <TableSkeleton rows={2} columns="1fr 1fr" />;
  if (versions.data.total === 0) return null;

  return (
    <section className="cp-card note-side">
      <h2>{t('NOTES.VERSIONS.TITLE', { count: versions.data.total })}</h2>
      <NoteVersionTable
        versions={versions.data.versions}
        current={current}
        selected={selected}
        canRestore={canRestore}
        onSelect={setChosen}
        onRestore={onRestore}
      />
      {diff.data ? <NoteVersionDiff diff={diff.data} /> : null}
    </section>
  );
}
