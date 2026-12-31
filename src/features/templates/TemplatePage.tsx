import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ApiError } from '@/api/client';
import { addTemplateVersion, createTemplate, fetchTemplate, fetchTemplates } from '@/api/guides.api';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useAsync } from '@/hooks/useAsync';
import { routeToHash } from '@/hooks/useHashRoute';
import type { Environment } from '@/types/api';
import type { TemplateScope, TemplateSummary } from '@/types/guides';
import { canDocumentService, isHubAdmin } from '@/utils/permissions';
import { templateSectionDetails } from '@/utils/templateDefinition';
import { TemplateForm } from './TemplateForm';
import '../guides/guides.css';
import './templates.css';
import { ManualAreaNav } from '@/features/guides/ManualAreaNav';
import { useMe, useNotify } from '@/stores/hubSelectors';

interface TemplateLocation {
  scope: TemplateScope;
  slug: string;
  version?: number;
}

interface TemplatePageProps {
  service: string;
  env: Environment;
  template?: TemplateLocation;
  onOpenTemplate: (template: TemplateLocation) => void;
  hideNavigation?: boolean;
}

function templateHref(env: Environment, service: string, template: TemplateLocation): string {
  return '#' + routeToHash({ env, screen: 'template', slug: service,
    templateScope: template.scope, templateSlug: template.slug, templateVersion: template.version });
}

export default function TemplatePage(props: TemplatePageProps): React.ReactElement {
  return props.template
    ? <TemplateDetailPage {...props} template={props.template} />
    : <TemplateListPage {...props} />;
}

function TemplateListPage({ service, env, onOpenTemplate, hideNavigation }: TemplatePageProps): React.ReactElement {
  const { t } = useTranslation();
  const me = useMe();
  const notify = useNotify();
  const [createScope, setCreateScope] = useState<TemplateScope | null>(null);
  const request = useAsync((signal) => fetchTemplates(service, signal), [service]);
  const permissions = { hub: isHubAdmin(me), service: canDocumentService(me, service) };
  const entries = request.data ?? [];
  const href = ({ scope, slug }: TemplateSummary): string => templateHref(env, service, { scope, slug });

  return (
    <section className="guide-page">
      {!hideNavigation && <ManualAreaNav env={env} active="templates" service={service} />}
      <h1>{t('TEMPLATES.TITLE')}</h1>
      {request.error ? <ErrorState error={request.error} onRetry={request.reload} />
        : !request.data ? <TableSkeleton rows={4} columns="1fr 1fr" />
        : (
          <>
            <TemplateGroup scope="service" entries={entries.filter((item) => item.scope === 'service' && item.service === service)}
              href={href}
              onCreate={permissions.service ? () => setCreateScope('service') : undefined} />
            <TemplateGroup scope="hub" entries={entries.filter((item) => item.scope === 'hub')}
              href={href}
              onCreate={permissions.hub ? () => setCreateScope('hub') : undefined} />
          </>
        )}
      {createScope && permissions[createScope] ? (
        <TemplateForm title={t(`TEMPLATES.CREATE.${createScope}`)} onClose={() => setCreateScope(null)}
          save={(draft) => createTemplate({ ...draft, scope: createScope, create_only: true,
            ...(createScope === 'service' ? { service } : {}) })}
          onSaved={(saved) => {
            setCreateScope(null);
            notify(t('TEMPLATES.CREATED'), 'success');
            onOpenTemplate({ scope: saved.scope, slug: saved.slug });
          }} />
      ) : null}
    </section>
  );
}

function TemplateGroup({ scope, entries, onCreate, href }: {
  scope: TemplateScope;
  entries: TemplateSummary[];
  onCreate?: () => void;
  href: (item: TemplateSummary) => string;
}): React.ReactElement {
  const { t } = useTranslation();
  return (
    <section className="cp-card guide-panel">
      <header className="guide-list-heading">
        <h2>{t(`TEMPLATES.LIST.${scope}`)}</h2>
        {onCreate ? <button type="button" className="cp-btn cp-btn--primary" onClick={onCreate}>
          {t(`TEMPLATES.CREATE.${scope}`)}
        </button> : null}
      </header>
      {entries.length ? (
        <ul className="guide-list-items">
          {entries.map((entry) => (
            <li className="guide-list-item" key={entry.slug}>
              <a className="guide-link" href={href(entry)}>{entry.name}</a>
              <ul className="guide-inline-list">
                <li><code>{entry.slug}</code></li>
                {entry.version !== null ? <li>{t('TEMPLATES.VERSION', { count: entry.version })}</li> : null}
                <li>{t('TEMPLATES.SECTION_COUNT', { count: entry.sections.length })}</li>
              </ul>
              {entry.description ? <p>{entry.description}</p> : null}
            </li>
          ))}
        </ul>
      ) : <EmptyState compact icon="description" title={t('TEMPLATES.EMPTY')} />}
    </section>
  );
}

function TemplateDetailPage({ template, service, env, onOpenTemplate }: TemplatePageProps & {
  template: TemplateLocation;
}): React.ReactElement {
  const { t } = useTranslation();
  const me = useMe();
  const notify = useNotify();
  const [editing, setEditing] = useState(false);
  const canEdit = template.scope === 'hub' ? isHubAdmin(me) : canDocumentService(me, service);
  const owner = template.scope === 'service' ? service : undefined;
  const request = useAsync(
    async (signal) => {
      const detail = await fetchTemplate(template.slug, owner, template.version, signal, template.scope);
      if (detail.scope !== template.scope || detail.service !== (owner ?? null)) {
        throw new ApiError('template not found', 404, 'ERRORS.NOT_FOUND');
      }
      return detail;
    },
    [template.slug, owner, template.version, template.scope],
  );

  if (request.error) return <ErrorState error={request.error} onRetry={request.reload} />;
  if (!request.data) return <TableSkeleton rows={4} columns="1fr 1fr" />;
  const detail = request.data;
  const sections = templateSectionDetails(detail.definition);
  const versions = detail.versions ?? [detail.version];

  return (
    <section className="guide-page">
      <ManualAreaNav env={env} active="templates" service={service} />
      <header>
        <div className="guide-list-heading">
          <h1>{detail.name}</h1>
          {canEdit ? <button type="button" className="cp-btn cp-btn--primary" onClick={() => setEditing(true)}>
            {t('TEMPLATES.ADD_VERSION')}
          </button> : null}
        </div>
        <div className="guide-inline-list">
          <span>{t(`TEMPLATES.SCOPE.${detail.scope}`)}</span>
          <code>{detail.slug}</code>
        </div>
        {detail.description ? <p>{detail.description}</p> : null}
      </header>

      <section className="cp-card guide-panel">
        <h2>{t('TEMPLATES.VERSIONS')}</h2>
        <ul className="guide-inline-list">
          {versions.map((version, index) => (
            <li key={version}>
              {detail.version === version ? (
                <span className="cp-tag" aria-current="page">{t('TEMPLATES.VERSION', { count: version })}</span>
              ) : (
                <a className="guide-link" href={templateHref(env, service, { ...template, version })}>
                  {t('TEMPLATES.VERSION', { count: version })}
                </a>
              )}
              {index === 0 ? <span className="template-latest">{t('TEMPLATES.LATEST')}</span> : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="cp-card guide-panel">
        <h2>{t('TEMPLATES.SECTIONS')}</h2>
        <ul className="guide-list-items">
          {sections.map((section) => (
            <li className="guide-list-item" key={section.id}>
              <div className="guide-list-heading">
                <h3>{section.title}</h3>
                <code>{section.id}</code>
                <span className="cp-tag">
                  {t(detail.required_sections.includes(section.id) ? 'TEMPLATES.REQUIRED' : 'TEMPLATES.OPTIONAL')}
                </span>
              </div>
              <div className="guide-inline-list">
                <span>{t('TEMPLATES.BLOCKS')}</span>
                {section.blocks.map((block, index) => <code key={index}>{block}</code>)}
              </div>
              {section.instructions ? <p className="template-instructions">{section.instructions}</p> : null}
            </li>
          ))}
        </ul>
        <details>
          <summary>{t('TEMPLATES.DEFINITION')}</summary>
          <pre className="template-definition">{JSON.stringify(detail.definition, null, 2)}</pre>
        </details>
      </section>
      {editing && canEdit ? (
        <TemplateForm title={t('TEMPLATES.ADD_VERSION')} definition={detail.definition} onClose={() => setEditing(false)}
          save={({ definition }) => addTemplateVersion(template.slug, { definition }, owner, template.scope)}
          onSaved={(saved) => {
            setEditing(false);
            notify(t(saved.created_version ? 'TEMPLATES.VERSION_SAVED' : 'TEMPLATES.VERSION_UNCHANGED'), 'success');
            if (saved.version !== detail.version && saved.version !== null) {
              onOpenTemplate({ ...template, version: saved.version });
            } else {
              request.reload();
            }
          }} />
      ) : null}
    </section>
  );
}
