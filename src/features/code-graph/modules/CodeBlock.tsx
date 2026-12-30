/** DUMB — un fragmento de código con el número de línea real de cada renglón, y un botón para copiarlo. */
import { useTranslation } from 'react-i18next';
import { Icon } from '@/components/common/Icon';

interface CodeBlockProps {
  code: string;
  /** El número de la primera línea del fragmento en su archivo. */
  firstLine: number;
  onCopy: () => void;
}

export function CodeBlock({ code, firstLine, onCopy }: CodeBlockProps): React.ReactElement {
  const { t } = useTranslation();
  const lines = code.split('\n');
  return (
    <div className="cg-codeblock">
      <button type="button" className="cp-btn cp-btn--ghost cg-codeblock-copy" onClick={onCopy}>
        <Icon name="content_copy" size={16} />
        {t('UX.MOD_SYM_COPY')}
      </button>
      <pre tabIndex={0} data-testid="symbol-code"><code>
        {lines.map((line, index) => (
          // El renglón y su número no cambian de orden: la posición sirve de clave.
          // eslint-disable-next-line react/no-array-index-key
          <span key={index} className="cg-codeline" data-line={firstLine + index}>{line || ' '}{'\n'}</span>
        ))}
      </code></pre>
    </div>
  );
}
