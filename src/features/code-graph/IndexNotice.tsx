/** DUMB — por qué el hub no puede mostrar el detalle del código: no recibió el índice, es de otro commit o el grafo es viejo. */
import { useTranslation } from 'react-i18next';
import type { IndexAvailability } from '@/types/codeModule';

const REASON_KEYS = {
  not_published: 'UX.MOD_INDEX_NOT_PUBLISHED',
  stale: 'UX.MOD_INDEX_STALE',
  old_graph: 'UX.MOD_INDEX_OLD_GRAPH',
} as const;

export function IndexNotice({ detail, testId }: { detail: IndexAvailability; testId: string }): React.ReactElement {
  const { t } = useTranslation();
  const reason = detail.reason ?? 'not_published';
  return <p className="cg-notice" role="note" data-testid={testId}>{t(REASON_KEYS[reason], { commit: (detail.commit ?? '').slice(0, 12) })}</p>;
}
