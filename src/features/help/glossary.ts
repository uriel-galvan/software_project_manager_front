/** Entradas del glosario: el texto vive en `UX.GLOSSARY_{ID}_TITLE` y `UX.GLOSSARY_{ID}_BODY` (con <strong> en los términos). */
export const GLOSSARY_TERMS = [
  'freshness',
  'endpoint',
  'usedBy',
  'unregistered',
  'deprecated',
  'environment',
  'coverage',
  'agentValidated',
  'mergeReplace',
] as const;

export type GlossaryTerm = (typeof GLOSSARY_TERMS)[number];

export function isGlossaryTerm(value: string | null): value is GlossaryTerm {
  return (GLOSSARY_TERMS as readonly string[]).includes(value ?? '');
}

/** Clave i18n base de una entrada (`UX.GLOSSARY_FRESHNESS`, `UX.GLOSSARY_USED_BY`…). */
export function glossaryKey(term: GlossaryTerm): string {
  return `UX.GLOSSARY_${term.replace(/([A-Z])/g, '_$1').toUpperCase()}`;
}
