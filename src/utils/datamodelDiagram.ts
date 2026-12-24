/**
 * El diagrama Mermaid viaja dentro del markdown del hub (el JSON no lo trae). Aquí solo se separa el
 * bloque del texto: no se interpreta el markdown ni se arman tablas con él (las tablas salen del JSON).
 */

/** El primer bloque ```mermaid del documento: es el que genera el hub; lo que escribe una nota va después. */
const FENCE = /^```mermaid[ \t]*\r?\n([\s\S]*?)\r?\n```[ \t]*$/m;

/** El texto del diagrama, o `null` si el documento no trae ninguno. */
export function extractMermaid(markdown: string): string | null {
  const found = FENCE.exec(markdown);
  const source = found?.[1]?.trim();
  return source ? source : null;
}

/** El markdown sin el bloque del diagrama (que se dibuja aparte), para mostrarlo como texto preformateado. */
export function withoutMermaid(markdown: string): string {
  return markdown.replace(FENCE, '').replace(/\n{3,}/g, '\n\n').trim();
}
