/**
 * DUMB — una lista de `archivo:línea` acotada: desde el grafo v3 llegan todos (hasta 500 por lista), así que se
 * muestran los primeros y se dice cuántos más hay, contando los que no cupieron en el tope de docpipe.
 */
import { useTranslation } from 'react-i18next';
import { MAX_SHOWN_SAMPLES, samplesNotShown } from '@/utils/codeGraph';

interface SampleListProps {
  samples: string[];
  /** Los que docpipe no guardó por el tope; `null` si la corrida es anterior a v3. */
  omitted?: number | null;
}

export function SampleList({ samples, omitted = null }: SampleListProps): React.ReactElement {
  const { t } = useTranslation();
  const more = samplesNotShown(samples.length, omitted);
  return (
    <ul className="cg-samples cp-code">
      {samples.slice(0, MAX_SHOWN_SAMPLES).map((sample) => <li key={sample}>{sample}</li>)}
      {more > 0 ? (
        <li className="cg-muted" data-testid="code-samples-more">
          {t('CODEGRAPH.NEIGHBOURS.SAMPLES_MORE', { count: more })}
        </li>
      ) : null}
    </ul>
  );
}
