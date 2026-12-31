/** SMART — el glosario del negocio: buscador (texto primero, significado después), filtro por servicio, lista y definición. */
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchNotes, searchGlossary } from '@/api/notes.api';
import { useAsync } from '@/hooks/useAsync';
import { useRouteQuery } from '@/hooks/useRouteQuery';
import { serviceCounts } from './glossaryModel';
import { TermDetail } from './TermDetail';
import { TermList } from './TermList';
import './glossary.css';
import { useEnvironment } from '@/stores/hubSelectors';

interface BusinessGlossaryProps {
  /** Lo que la persona escribió (ya con espera); vacío = sin búsqueda. */
  query: string;
  onCount: (count: number) => void;
}

const NO_SERVICE = '-';

export function BusinessGlossary({ query, onCount }: BusinessGlossaryProps): React.ReactElement {
  const { t } = useTranslation();
  const environment = useEnvironment();
  const [route, patch] = useRouteQuery();
  const service = route.get('svc') ?? '';
  const chosen = route.get('note');
  const all = useAsync((signal) => fetchNotes({ type: 'glosario', withSummary: true }, signal), [environment]);
  const found = useAsync((signal) => (query ? searchGlossary(query, service === NO_SERVICE ? '' : service, signal) : Promise.resolve(null)), [environment, query, service]);
  const notes = useMemo(() => all.data?.notes ?? [], [all.data]);
  useEffect(() => { onCount(all.data?.total ?? 0); }, [all.data, onCount]);

  const visible = useMemo(() => notes.filter((note) => (service === '' ? true : service === NO_SERVICE ? note.service === null : note.service === service)), [notes, service]);
  const hits = query && found.data ? found.data.notes.filter((hit) => service !== NO_SERVICE || hit.service === null) : null;
  const shown = hits ?? visible;
  const selected = shown.some((note) => note.slug === chosen) ? chosen : shown[0]?.slug ?? null;
  const select = (slug: string): void => patch({ note: slug });
  const chips = serviceCounts(notes);

  if (all.error) return <p className="hub-muted" role="alert">{t('UX.GLOSSARY_BIZ_ERROR')}</p>;
  return (
    <div className="gl">
      <div className="gl-chips" role="group" aria-label={t('UX.GLOSSARY_SERVICE_FILTER')}>
        <button type="button" className="gl-chip" aria-pressed={service === ''} onClick={() => patch({ svc: undefined })}>{t('UX.GLOSSARY_ALL')}</button>
        {chips.map((chip) => {
          const value = chip.service ?? NO_SERVICE;
          return (
            <button key={value} type="button" className="gl-chip" aria-pressed={service === value} onClick={() => patch({ svc: value })}>
              {chip.service ?? t('UX.GLOSSARY_BIZ_NO_SERVICE')}
            </button>
          );
        })}
      </div>
      <p className="gl-status" role="status" aria-live="polite">
        {query && found.isLoading ? t('UX.GLOSSARY_SEARCHING') : null}
        {query && found.data ? t('UX.GLOSSARY_RESULTS', { count: found.data.total, total: found.data.total, text: found.data.lexical, meaning: found.data.semantic }) : null}
      </p>
      {all.isLoading && notes.length === 0 ? <p className="hub-muted" role="status">{t('UX.GLOSSARY_BIZ_LOADING')}</p> : null}
      {!all.isLoading && shown.length === 0 && !found.isLoading ? <p className="hub-muted">{t('UX.GLOSSARY_NONE')}</p> : null}
      {shown.length > 0 ? (
        <div className="gl-split">
          <TermList notes={visible} hits={hits} selected={selected} onSelect={select} />
          {selected ? <TermDetail slug={selected} onSelect={select} /> : null}
        </div>
      ) : null}
    </div>
  );
}
