import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { href, type Route, type View, type PreviewState } from './prototype-model';

export function RouteLink({ view, label, extras = {}, primary = false, isCurrent = false }: { view: View; label: string; extras?: Partial<Route>; primary?: boolean; isCurrent?: boolean }): React.ReactElement {
  const { t } = useTranslation();
  return <a className={primary ? 'button primary' : ''} href={href(view, extras)} aria-current={isCurrent ? 'page' : undefined}>{t(`UI.${label}`)}</a>;
}
export function Heading({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }): React.ReactElement {
  const { t } = useTranslation();
  return <div className="page-heading"><div><h1>{title}</h1>{intro && <p className="muted">{t(`UI.${intro}`)}</p>}</div>{action}</div>;
}
export function Panel({ title, children }: { title: string; children: ReactNode }): React.ReactElement {
  const { t } = useTranslation();
  return <section className="card"><h2>{t(`UI.${title}`)}</h2>{children}</section>;
}
export function SectionNav({ view, entries, active }: { view: View; entries: Array<[string, string]>; active: string }): React.ReactElement {
  const { t } = useTranslation();
  return <nav className="section-nav" aria-label={t('UI.section')}>{entries.map(([tab, key]) => <a key={tab} href={href(view, { tab })} aria-current={tab === active ? 'page' : undefined}>{t(`UI.${key}`)}</a>)}</nav>;
}
export function StatePanel({ state, onRecover }: { state: PreviewState; onRecover: () => void }): React.ReactElement | null {
  const { t } = useTranslation();
  if (state === 'ready') return null;
  if (state === 'loading') return <section className="card" aria-label={t('UI.loadingTitle')} aria-busy="true"><h2>{t('UI.loadingTitle')}</h2><p>{t('UI.loadingHint')}</p>{[1, 2, 3].map(value => <div className="skeleton" key={value} />)}</section>;
  const title = state === 'error' ? 'errorTitle' : state === 'empty' ? 'emptyTitle' : 'forbiddenTitle';
  const hint = state === 'error' ? 'errorHint' : state === 'empty' ? 'emptyHint' : 'forbiddenHint';
  return <section className="card empty" role={state === 'error' ? 'alert' : undefined}><h2>{t(`UI.${title}`)}</h2><p>{t(`UI.${hint}`)}</p><button type="button" onClick={onRecover}>{t(`UI.${state === 'error' ? 'retry' : 'backServices'}`)}</button></section>;
}
