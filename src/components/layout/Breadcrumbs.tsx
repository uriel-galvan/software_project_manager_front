import { useTranslation } from 'react-i18next';

export interface Crumb { label: string; isCode?: boolean; onClick?: () => void }

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }): React.ReactElement {
  const { t } = useTranslation();
  return <nav className="hub-breadcrumbs" aria-label={t('UX.LOCATION')}><ol>{crumbs.map((crumb, index) => <li key={`${index}-${crumb.label}`}>
    {index > 0 && <span aria-hidden="true">/</span>}
    {index < crumbs.length - 1 && crumb.onClick ? <button type="button" onClick={crumb.onClick} className={crumb.isCode ? 'cp-code' : undefined}>{crumb.label}</button> : <span className={crumb.isCode ? 'cp-code' : undefined} aria-current={index === crumbs.length - 1 ? 'page' : undefined}>{crumb.label}</span>}
  </li>)}</ol></nav>;
}
