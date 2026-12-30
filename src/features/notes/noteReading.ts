/**
 * Prepara el cuerpo de una nota de glosario para leerla: separa lo que la pantalla pinta aparte
 * (subtítulo, preguntas que responde, referencias de código) del resto. Determinista, sin IA:
 * solo reconoce las convenciones con las que el hub escribe estas notas.
 */

export interface NoteReading {
  /** Lo que sigue al « — » del encabezado: la definición en una línea. */
  lede: string;
  /** Las preguntas de «Responde a: …». */
  questions: string[];
  /** Referencias `ruta:líneas` en el orden en que salen; el cuerpo las marca con `[^n]`. */
  refs: string[];
  /** El markdown que queda por pintar. */
  body: string;
}

const HEADING = /^#\s+(.*?)\s*$/;
const ANSWERS = /^>\s*(?:Responde a|Responde|Answers)\s*:\s*(.*)$/i;
const PATH = /^(?:[\w.-]+\/)+[\w.-]+\.\w+(?::\d+(?:-\d+)?)?$/;
const PAREN_PATHS = /\s?\(([^()\n]+)\)/g;

/** El subtítulo del encabezado: «Título — subtítulo». */
function ledeOf(heading: string): string {
  const cut = heading.search(/\s[—–-]\s/);
  return cut < 0 ? '' : heading.slice(cut).replace(/^\s[—–-]\s/, '').trim();
}

/** Cada «¿…?»; si el texto no trae signos, la frase entera cuenta como una sola. */
export function splitQuestions(text: string): string[] {
  const found = text.match(/¿[^?]*\?/g);
  if (found) return found.map((question) => question.trim());
  const plain = text.trim();
  return plain ? [plain] : [];
}

/** Cambia `(ruta.py:1-9)` por `[^n]` y devuelve las rutas; un paréntesis con otra cosa se deja igual. */
export function numberRefs(body: string): { body: string; refs: string[] } {
  const refs: string[] = [];
  const numberOf = (path: string): number => {
    const known = refs.indexOf(path);
    if (known >= 0) return known + 1;
    refs.push(path);
    return refs.length;
  };
  const text = body.replace(PAREN_PATHS, (whole, inner: string) => {
    const paths = inner.split(/\s*[;,]\s*/).map((part) => part.trim());
    if (!paths.every((path) => PATH.test(path))) return whole;
    return paths.map((path) => `[^${numberOf(path)}]`).join('');
  });
  return { body: text, refs };
}

export function readNote(source: string): NoteReading {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  let lede = '';
  let questions: string[] = [];
  const kept: string[] = [];
  let heading = false;
  let answers = false;
  for (const line of lines) {
    const title = HEADING.exec(line);
    if (!heading && title) {
      heading = true;
      lede = ledeOf(title[1]);
      continue;
    }
    const asked = ANSWERS.exec(line);
    if (!answers && asked) {
      answers = true;
      questions = splitQuestions(asked[1]);
      continue;
    }
    kept.push(line);
  }
  const numbered = numberRefs(kept.join('\n').replace(/^\s*\n/, ''));
  return { lede, questions, refs: numbered.refs, body: numbered.body.trim() };
}
