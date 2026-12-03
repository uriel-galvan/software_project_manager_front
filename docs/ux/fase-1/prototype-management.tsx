import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { selectedService, type ScreenProps } from './prototype-model';
import { Heading, Panel, RouteLink, SectionNav } from './prototype-ui';

export function UploadForm({ route, capabilities }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [service, setService] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [hasError, setError] = useState(false);
  const [isDone, setDone] = useState(false);
  const [isDragging, setDragging] = useState(false);
  const selectFile = (selected: File | undefined): void => { setFile(selected || null); setError(Boolean(selected && !selected.name.toLowerCase().endsWith('.zip'))); setDone(false); };
  return <div className="split"><Panel title="uploadTitle"><p>{t('UI.uploadIntro')}</p>{!capabilities.canDocument && <div className="notice warning">{t('UI.uploadDenied')}</div>}<form className="form" data-dirty={file !== null} onSubmit={event => { event.preventDefault(); if (!file || !file.name.toLowerCase().endsWith('.zip')) setError(true); else setDone(true); }}>
    <fieldset disabled={!capabilities.canDocument}><label><span>{t('UI.service')}</span><select aria-label={t('UI.service')} required value={service} onChange={event => setService(event.target.value)}><option value="">{t('UI.chooseService')}</option><option value="helpdesk">Help Desk</option></select></label>
      <label>{t('UI.destination')}<input value={route.env} readOnly aria-describedby="destination-help" /></label><p className="muted" id="destination-help">{t('UI.destinationHelp')}</p>
      <label><span>{t('UI.mode')}</span><select aria-label={t('UI.mode')}><option value="merge">{t('UI.merge')}</option><option value="replace">{t('UI.replace')}</option></select></label><p className="muted">{t('UI.modeHelp')}</p>
      <div className={`dropzone ${isDragging ? 'dragging' : ''}`} onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); if (capabilities.canDocument) selectFile(event.dataTransfer.files[0]); }}><label>{t('UI.drop')}<input ref={inputRef} type="file" aria-label={t('UI.file')} accept=".zip,application/zip" onChange={event => selectFile(event.target.files?.[0])} aria-describedby="file-help file-error" aria-invalid={hasError} /></label><p id="file-help">{t('UI.fileHelp')}</p></div>
      {file && <div className="actions"><span>{file.name} · {file.size} B</span><button type="button" onClick={() => { selectFile(undefined); if (inputRef.current) inputRef.current.value = ''; }}>{t('UI.removeFile')}</button></div>}
      <p id="file-error" className="field-error" role={hasError ? 'alert' : undefined} hidden={!hasError}>{t('UI.fileError')}</p><div className="notice"><strong>{t('UI.destinationSummary', { service: service || '—', env: route.env })}</strong><p>{t('UI.noRealData')}</p></div><button className="primary" type="submit">{t('UI.simulateUpload')}</button>
    </fieldset>{isDone && <div role="status" className="notice success">{t('UI.uploadSuccess')}</div>}
  </form></Panel><Panel title="afterUpload"><ol><li>{t('UI.received')}</li><li>{t('UI.processing')}</li><li>{t('UI.completed')}</li></ol></Panel></div>;
}
export function ManagementScreen(props: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const tab = props.route.tab || 'upload';
  const entries: Array<[string, string]> = [['upload', 'upload'], ['coverage', 'coverage'], ['history', 'history'], ['mcp', 'mcp']];
  if (props.capabilities.canManage) entries.push(['writers', 'writers']);
  return <><Heading title={t('UI.management')} intro="managementIntro" /><SectionNav view="manage" active={tab} entries={entries} />{tab === 'upload' ? <UploadForm {...props} /> : <Panel title={tab}><p>{t(`UI.${tab}Body`)}</p></Panel>}</>;
}
export function AdminScreen({ route, capabilities }: ScreenProps): React.ReactElement {
  const { t } = useTranslation();
  const service = selectedService(route);
  const [name, setName] = useState(service.name);
  const [isSaved, setSaved] = useState(false);
  return <><nav className="breadcrumbs" aria-label={t('UI.location')}><RouteLink view="services" label="services" /><RouteLink view="service" label="service" /></nav><Heading title={t('UI.adminTitle', { name: service.name })} intro="adminIntro" />{!capabilities.canManage ? <Panel title="forbiddenTitle"><p>{t('UI.forbiddenHint')}</p><RouteLink view="service" label="backServices" /></Panel> : <><Panel title="serviceData"><form className="form" onSubmit={event => { event.preventDefault(); setSaved(true); }}><label>{t('UI.name')}<input required value={name} onChange={event => setName(event.target.value)} /></label><p>{t('UI.identifier')}: <code>{service.slug}</code></p><div className="actions"><button className="primary" type="submit">{t('UI.simulateSave')}</button><RouteLink view="service" label="cancel" /></div>{isSaved && <p role="status" className="notice success">{t('UI.saveSuccess')}</p>}</form></Panel><details className="card"><summary>{t('UI.hostsTokens')}</summary><p>{t('UI.hostsHint')}</p></details></>}</>;
}
