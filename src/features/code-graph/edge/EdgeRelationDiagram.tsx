/** DUMB — pequeño diagrama de la base: qué modelos de un módulo apuntan (FK) a qué modelos del otro. */
import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { EdgeDetail } from '@/types/codeEdgeDetail';
import { EdgeFieldInfo } from './EdgeFieldInfo';
import { EdgeRelationTraits } from './EdgeRelationTraits';
import { buildRelationDiagram } from './relationDiagram';

interface EdgeRelationDiagramProps {
  slug: string;
  detail: EdgeDetail;
}

const RelationFlow = lazy(() => import('./RelationFlow'));

export function EdgeRelationDiagram({ slug, detail }: EdgeRelationDiagramProps): React.ReactElement | null {
  const { t } = useTranslation();
  const [picked, setPicked] = useState<{ key: string; modelLabel: string | null; field: string } | null>(null);
  const diagram = buildRelationDiagram(detail.relationSamples);
  if (diagram.links.length === 0) return null;
  return (
    <section className="cp-card cg-rd" aria-label={t('UX.EDGE_DIAGRAM_TITLE')} data-testid="edge-relation-diagram">
      <h3>{t('UX.EDGE_DIAGRAM_TITLE')}</h3>
      <p className="cg-muted">{t('UX.EDGE_DIAGRAM_HELP', { source: detail.source, target: detail.target })}</p>
      <Suspense fallback={<div className="cg-flow-loading" role="status">{t('UX.EXPLORER_LAYOUT_LOADING')}</div>}>
        <RelationFlow diagram={diagram} />
      </Suspense>
      <EdgeRelationTraits links={diagram.links} selected={picked?.key ?? null}
        onSelect={(key, modelLabel, field) => setPicked(picked?.key === key ? null : { key, modelLabel, field })} />
      {picked?.modelLabel ? (
        <EdgeFieldInfo key={picked.key} slug={slug} modelLabel={picked.modelLabel} field={picked.field} onClose={() => setPicked(null)} />
      ) : picked ? <p className="cg-muted" role="status">{t('UX.EDGE_FIELD_OLD_INDEX')}</p> : null}
      {diagram.omitted > 0 && <p className="cg-muted">{t('UX.EDGE_DIAGRAM_OMITTED', { total: diagram.omitted })}</p>}
    </section>
  );
}
