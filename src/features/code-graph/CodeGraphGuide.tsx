/**
 * DUMB — guía breve de la pestaña «Código»: qué pregunta responde, cómo leer cada parte y un ejemplo real del
 * servicio (su primer ciclo y la dependencia más barata de cortar).
 */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';
import type { CycleExample } from '@/utils/codeGraph';

interface CodeGraphGuideProps {
  slug: string;
  example: CycleExample | null;
  isOpen: boolean;
  onToggle: (isOpen: boolean) => void;
  onSelectUnit: (unit: string) => void;
}

/** Título y texto de cada paso, escritos enteros para que la prueba de i18n los encuentre. */
const STEPS: ReadonlyArray<readonly [string, string]> = [
  ['CODEGRAPH.GUIDE.STEP_DEPENDENCY.TITLE', 'CODEGRAPH.GUIDE.STEP_DEPENDENCY.BODY'],
  ['CODEGRAPH.GUIDE.STEP_CYCLES.TITLE', 'CODEGRAPH.GUIDE.STEP_CYCLES.BODY'],
  ['CODEGRAPH.GUIDE.STEP_MATRIX.TITLE', 'CODEGRAPH.GUIDE.STEP_MATRIX.BODY'],
  ['CODEGRAPH.GUIDE.STEP_MODULE.TITLE', 'CODEGRAPH.GUIDE.STEP_MODULE.BODY'],
];

export function CodeGraphGuide({ slug, example, isOpen, onToggle, onSelectUnit }: CodeGraphGuideProps): React.ReactElement {
  const { t, i18n } = useTranslation();
  const members = example
    ? new Intl.ListFormat(i18n.language, { type: 'conjunction' }).format(example.members)
    : '';

  return (
    <details
      className="cp-card cg-guide"
      open={isOpen}
      onToggle={(event) => onToggle(event.currentTarget.open)}
      data-testid="code-guide"
    >
      <summary>
        <Icon name="help_outline" size={18} />
        <span>{t('CODEGRAPH.GUIDE.TITLE')}</span>
      </summary>
      <div className="cg-guide-body">
        <p>{t('CODEGRAPH.GUIDE.INTRO')}</p>
        <ol className="cg-guide-steps">
          {STEPS.map(([title, body]) => (
            <li key={title}>
              <strong>{t(title)}</strong>
              <span>{t(body)}</span>
            </li>
          ))}
        </ol>
        <div className="cg-guide-example" data-testid="code-guide-example">
          <strong>{t('CODEGRAPH.GUIDE.EXAMPLE_TITLE')}</strong>
          {example ? (
            <>
              <span>
                {t('CODEGRAPH.GUIDE.EXAMPLE_CYCLE', {
                  members,
                  source: example.edge.source,
                  target: example.edge.target,
                  imports: example.edge.imports,
                  deferred: example.edge.deferred,
                  relations: example.edge.relations,
                })}
              </span>
              <button type="button" className="cg-link" onClick={() => onSelectUnit(example.edge.source)}>
                {t('CODEGRAPH.GUIDE.EXAMPLE_OPEN', { unit: example.edge.source })}
              </button>
            </>
          ) : (
            <span>{t('CODEGRAPH.GUIDE.EXAMPLE_NO_CYCLE')}</span>
          )}
        </div>
        <p className="cg-muted">{t('CODEGRAPH.GUIDE.AGENTS', { slug })}</p>
      </div>
    </details>
  );
}
