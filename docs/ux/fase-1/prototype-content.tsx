import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScreenProps } from './prototype-model';
import { Heading, Panel, RouteLink, SectionNav } from './prototype-ui';
import { EndpointTable } from './prototype-services';

export function TechnicalScreen({ route }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const tab = route.tab || 'endpoints';
  const [query, setQuery] = useState('');
  const hasResults = !query || `${t('UI.moduleTitle')} tickets ${t('UI.flowTitle')}`.toLowerCase().includes(query.toLowerCase());
  return <><Heading title={t('UI.technical')} intro="technicalIntro" /><SectionNav view="technical" active={tab} entries={[[ 'endpoints', 'endpoints' ], ['modules', 'modules'], ['flows', 'flows']]} />
    {tab === 'endpoints' ? <EndpointTable /> : <Panel title={tab === 'modules' ? 'modules' : 'flows'}><label>{t('UI.knowledgeSearch')}<input type="search" value={query} placeholder={t('UI.knowledgePlaceholder')} onChange={event => setQuery(event.target.value)} /></label>{hasResults ? <ul className="list"><li><RouteLink view={tab === 'modules' ? 'module' : 'note'} label={tab === 'modules' ? 'moduleTitle' : 'flowTitle'} /><p>{t(`UI.${tab === 'modules' ? 'moduleSummary' : 'flowSummary'}`)}</p></li></ul> : <p role="status">{t('UI.searchEmpty')}</p>}</Panel>}
  </>;
}
export function ModuleScreen(): React.ReactElement {
  const { t } = useTranslation();
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="technical" label="modules" extras={{ tab: 'modules' }} /></nav><Heading title={t('UI.moduleTitle')} intro="moduleSummary" /><Panel title="technicalRelations"><p>{t('UI.moduleBody')}</p><div className="actions"><RouteLink view="note" label="moduleNote" /><RouteLink view="endpoint" label="moduleEndpoints" /></div></Panel></>;
}
export function NoteScreen(): React.ReactElement {
  const { t } = useTranslation();
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="technical" label="technical" /><RouteLink view="module" label="moduleTitle" /></nav><Heading title={t('UI.technicalNote')} /><Panel title="technicalRelations"><p>{t('UI.technicalBody')}</p><RouteLink view="endpoint" label="moduleEndpoints" /></Panel></>;
}
export function ManualsScreen(): React.ReactElement {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const hasResults = !query || `${t('UI.manualTitle')} tickets`.toLowerCase().includes(query.toLowerCase());
  return <><Heading title={t('UI.manuals')} intro="manualsIntro" /><nav className="section-nav" aria-label={t('UI.section')}><RouteLink view="manuals" label="guides" isCurrent /><RouteLink view="templates" label="templates" /></nav><Panel title="guides"><label>{t('UI.knowledgeSearch')}<input type="search" value={query} placeholder={t('UI.knowledgePlaceholder')} onChange={event => setQuery(event.target.value)} /></label>{hasResults ? <ul className="list"><li><RouteLink view="manual" label="manualTitle" /><p>{t('UI.manualSummary')}</p></li></ul> : <p role="status">{t('UI.searchEmpty')}</p>}</Panel></>;
}
export function ManualScreen({ route }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="manuals" label="manuals" /></nav><Heading title={t('UI.manualTitle')} intro="manualSummary" /><Panel title={route.tab === "revisions" ? "revisions" : "manualReading"}><article className="reading"><p>{t('UI.manualBody')}</p><details><summary>{t('UI.manualActions')}</summary><p>{t('UI.lifecycle')}</p><RouteLink view="manual" label="reviewDraft" extras={{ tab: 'revisions' }} /></details></article></Panel></>;
}
export function TemplatesScreen(): React.ReactElement {
  const { t } = useTranslation();
  const [scope, setScope] = useState('service');
  return <><Heading title={t('UI.templates')} intro="templateIntro" /><nav className="section-nav" aria-label={t('UI.section')}><RouteLink view="manuals" label="guides" /><RouteLink view="templates" label="templates" isCurrent /></nav><Panel title="templates"><label><span>{t('UI.templateScope')}</span><select aria-label={t('UI.templateScope')} value={scope} onChange={event => setScope(event.target.value)}><option value="service">{t('UI.serviceScope')}</option><option value="hub">{t('UI.hubScope')}</option></select></label><ul className="list"><li><RouteLink view="template" label="templateTitle" extras={{ tab: scope }} /><p>{t(`UI.${scope === 'hub' ? 'hubScope' : 'serviceScope'}`)} · {t('UI.templateVersion')}</p></li></ul></Panel></>;
}
export function TemplateScreen({ route, capabilities }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const [isEditing, setEditing] = useState(false);
  const [isSaved, setSaved] = useState(false);
  const [name, setName] = useState(t('UI.templateTitle'));
  const [definition, setDefinition] = useState('{ "secciones": [] }');
  const canEdit = route.tab === 'hub' ? capabilities.canManageHub : capabilities.canDocument;
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="manuals" label="manuals" /><RouteLink view="templates" label="templates" /></nav><Heading title={t('UI.templateTitle')} intro="templateRules" />
    <Panel title="templateSections"><ul><li>{t('UI.objective')}</li><li>{t('UI.steps')}</li><li>{t('UI.validation')}</li></ul><p>{t(`UI.${route.tab === 'hub' ? 'hubScope' : 'serviceScope'}`)} · {t('UI.templateVersion')}</p>{canEdit && !isEditing && <button onClick={() => setEditing(true)}>{t('UI.templateAdmin')}</button>}
      {isEditing && <form onSubmit={event => { event.preventDefault(); setEditing(false); setSaved(true); }} className="form"><label>{t('UI.templateName')}<input value={name} onChange={event => setName(event.target.value)} required /></label><label>{t('UI.definition')}<textarea value={definition} onChange={event => setDefinition(event.target.value)} rows={4} /></label><div className="actions"><button className="primary" type="submit">{t('UI.simulateSave')}</button><button type="button" onClick={() => setEditing(false)}>{t('UI.cancel')}</button></div></form>}
      {isSaved && <p className="notice success" role="status">{t('UI.saveSuccess')}</p>}<details><summary>{t('UI.versions')}</summary><p>{t('UI.templateVersion')}</p></details>
    </Panel>
  </>;
}
