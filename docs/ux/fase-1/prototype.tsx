import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import i18n from 'i18next';
import { initReactI18next, useTranslation } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';
import { areaFor, href, readRoute, resolveCapabilities, type PreviewState, type ScreenProps, type View } from './prototype-model';
import { Heading, RouteLink, StatePanel } from './prototype-ui';
import { Catalog, EndpointScreen, ServiceScreen } from './prototype-services';
import { TechnicalScreen, ModuleScreen, NoteScreen, ManualsScreen, ManualScreen, TemplatesScreen, TemplateScreen } from './prototype-content';
import { ManagementScreen, AdminScreen } from './prototype-management';
import './prototype.css';

void i18n.use(initReactI18next).init({ resources: { es: { translation: es }, en: { translation: en } }, lng: 'es', fallbackLng: 'es', interpolation: { escapeValue: false } });

function Navigation({ view, close }: { view: View; close?: () => void }): React.ReactElement {
  const { t } = useTranslation();
  const area = areaFor(view);
  const groups: Array<{ view: View; label: string; children: Array<[View, string, string]> }> = [
    { view: 'services', label: 'services', children: [] },
    { view: 'technical', label: 'technical', children: [['technical', 'endpoints', 'endpoints'], ['technical', 'modules', 'modules'], ['technical', 'flows', 'flows']] },
    { view: 'manuals', label: 'manuals', children: [['manuals', 'guides', ''], ['templates', 'templates', '']] },
    { view: 'manage', label: 'management', children: [] },
  ];
  return <nav aria-label={t('UI.navigation')} onClick={event => { if ((event.target as HTMLElement).closest('a')) close?.(); }}>{groups.map(group => <div className="nav-group" key={group.view}><a className="nav-parent" href={href(group.view)} aria-current={area === group.view ? 'page' : undefined}>{t(`UI.${group.label}`)}</a>{group.children.map(([childView, label, tab]) => <a className="nav-child" href={href(childView, { tab })} key={label}>{t(`UI.${label}`)}</a>)}</div>)}</nav>;
}
function SearchDialog(): React.ReactElement {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const queryInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const hasResults = query.trim() && 'tickets helpdesk api'.includes(query.toLowerCase());
  return <><button id="open-search" type="button" onClick={() => { dialog.current?.showModal(); queryInput.current?.focus(); }}>{t('UI.search')}</button><dialog ref={dialog} aria-labelledby="search-title" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close(); } }}><div className="dialog-head"><h2 id="search-title">{t('UI.searchTitle')}</h2><button onClick={() => dialog.current?.close()}>{t('UI.close')}</button></div><label>{t('UI.searchQuery')}<input ref={queryInput} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={t('UI.searchHint')} /></label><div onClick={event => { if ((event.target as HTMLElement).closest('a')) dialog.current?.close(); }} aria-live="polite">{hasResults ? <ul className="list"><li><RouteLink view="endpoint" label="endpoints" /></li><li><RouteLink view="manual" label="manualTitle" /></li></ul> : <p>{t(`UI.${query ? 'searchEmpty' : 'searchPrompt'}`)}</p>}</div></dialog></>;
}
function Prototype(): React.ReactElement {
  const { t, i18n: translations } = useTranslation();
  const [route, setRoute] = useState(readRoute);
  const [preview, setPreview] = useState<PreviewState>('ready');
  const [access, setAccess] = useState<'full' | 'read'>('full');
  const [isDark, setDark] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLElement>(null);
  useEffect(() => {
    const onRoute = (): void => { setRoute(readRoute()); menu.current?.close(); requestAnimationFrame(() => content.current?.focus()); };
    window.addEventListener('hashchange', onRoute);
    return () => window.removeEventListener('hashchange', onRoute);
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = isDark ? 'dark' : 'light'; document.documentElement.lang = translations.language; }, [isDark, translations.language]);
  const capabilities = resolveCapabilities(access, route.service);
  const onFilter = (key: string, value: string): void => { const params = new URLSearchParams(location.hash.slice(1)); params.set('view', route.view); params.set(key, value); history.replaceState(null, '', `#${params}`); setRoute(readRoute()); };
  const props: ScreenProps = { route, capabilities, onFilter };
  const renderScreen = (): React.ReactElement => {
    if (route.view === 'services') return <Catalog {...props} />;
    if (route.view === 'service') return <ServiceScreen {...props} />;
    if (route.view === 'endpoint') return <EndpointScreen {...props} />;
    if (route.view === 'technical') return <TechnicalScreen {...props} />;
    if (route.view === 'module') return <ModuleScreen />;
    if (route.view === 'note') return <NoteScreen />;
    if (route.view === 'manuals') return <ManualsScreen />;
    if (route.view === 'manual') return <ManualScreen {...props} />;
    if (route.view === 'templates') return <TemplatesScreen />;
    if (route.view === 'template') return <TemplateScreen {...props} />;
    if (route.view === 'manage') return <ManagementScreen {...props} />;
    if (route.view === 'admin') return <AdminScreen {...props} />;
    return <Heading title={t('UI.services')} />;
  };
  const isGlobal = ['manuals', 'manual', 'templates', 'template'].includes(route.view);
  return <><a className="skip" href="#content" onClick={event => { event.preventDefault(); content.current?.focus(); }}>{t('UI.skip')}</a>
    <aside className="preview" aria-label={t('UI.proposal')}><strong>{t('UI.proposal')}</strong><span>{t('UI.demo')}</span><label>{t('UI.view')}<select aria-label={t('UI.view')} value={preview} onChange={event => setPreview(event.target.value as PreviewState)}>{['ready', 'loading', 'empty', 'error', 'forbidden'].map(value => <option key={value} value={value}>{t(`UI.${value}`)}</option>)}</select></label><label>{t('UI.access')}<select aria-label={t('UI.access')} value={access} onChange={event => setAccess(event.target.value as 'full' | 'read')}><option value="full">{t('UI.full')}</option><option value="read">{t('UI.read')}</option></select></label></aside>
    <header className="topbar"><button className="mobile-only" id="open-menu" onClick={() => menu.current?.showModal()}>{t('UI.menu')}</button><a className="brand" href={href('services')}>{t('UI.brand')} <span>/ {t('UI.product')}</span></a><div className="header-tools"><SearchDialog /><label>{t('UI.environment')}<select aria-label={t('UI.environment')} value={route.env} onChange={event => { const hasFile = document.querySelector('[data-dirty="true"]'); if (!hasFile || window.confirm(t('UI.leaveUpload'))) location.hash = href(route.view, { ...route, env: event.target.value }); }}><option value="dev">{t('UI.dev')}</option><option value="staging">{t('UI.staging')}</option><option value="prod">{t('UI.prod')}</option></select></label><label className="language"><span className="sr-only">{t('UI.language')}</span><select aria-label={t('UI.language')} value={translations.language} onChange={event => { void translations.changeLanguage(event.target.value); }}><option value="es">ES</option><option value="en">EN</option></select></label><button aria-pressed={isDark} onClick={() => setDark(!isDark)}>{t(`UI.${isDark ? 'light' : 'dark'}`)}</button></div></header>
    <div className="workspace"><aside className="sidebar"><div className="sidebar-heading">{t('UI.product')}</div><Navigation view={route.view} /><details><summary>{t('UI.reference')}</summary><p>{t('UI.referenceBody')}</p></details></aside><div className="content-wrap"><div className="context"><span>{t(`UI.${areaFor(route.view) === 'manage' ? 'management' : areaFor(route.view)}`)}</span><span>{isGlobal ? t('UI.globalScope') : t(`UI.${route.env}`)}</span></div><main id="content" ref={content} tabIndex={-1}>{preview === 'ready' ? <div key={`${route.view}/${route.service}/${route.env}`}>{renderScreen()}</div> : <StatePanel state={preview} onRecover={() => { setPreview('ready'); if (preview === 'forbidden') location.hash = href('services'); }} />}</main></div></div>
    <dialog className="mobile-menu" ref={menu} aria-label={t('UI.menu')}><button onClick={() => menu.current?.close()}>{t('UI.close')}</button><Navigation view={route.view} close={() => menu.current?.close()} /></dialog>
  </>;
}
const root = document.getElementById('prototype-root');
if (root) createRoot(root).render(<Prototype />);
