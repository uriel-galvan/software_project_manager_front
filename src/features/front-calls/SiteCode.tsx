/** DUMB — la sentencia del frontend donde se hace la llamada, en el mismo bloque oscuro que los imports del backend. */
import { tokenizeLine } from '@/features/code-graph/edge/edgeModel';
import '@/features/code-graph/edge/edge.css';

interface SiteCodeProps {
  text: string;
  firstLine: number;
}

const NO_NAMES: ReadonlySet<string> = new Set();

export function SiteCode({ text, firstLine }: SiteCodeProps): React.ReactElement {
  return (
    <div className="cg-ecode fc-code" data-testid="front-site-code">
      <pre tabIndex={0}>
        {text.split('\n').map((line, index) => (
          <span key={index} className="cg-ecode-line">
            <span className="cg-ecode-no" aria-hidden="true">{firstLine + index}</span>
            {tokenizeLine(line, NO_NAMES).map((token, at) => <span key={at} className={`cg-tok-${token.kind}`}>{token.text}</span>)}
          </span>
        ))}
      </pre>
    </div>
  );
}
