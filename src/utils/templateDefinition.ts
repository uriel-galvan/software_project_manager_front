import type { TemplateDefinition } from '@/types/guides';

type ParseResult =
  | { definition: TemplateDefinition; error?: never }
  | { definition?: never; error: 'INVALID_JSON' | 'EXPECTED_OBJECT' };

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseTemplateJson(input: string): ParseResult {
  let decoded: unknown;
  try {
    decoded = JSON.parse(input);
  } catch {
    return { error: 'INVALID_JSON' };
  }
  return isObject(decoded) ? { definition: decoded } : { error: 'EXPECTED_OBJECT' };
}

export function templateSectionDetails(definition: TemplateDefinition) {
  if (!Array.isArray(definition.secciones)) return [];
  return (definition.secciones as unknown[]).filter(isObject).flatMap((section) => (
    typeof section.id === 'string' && typeof section.titulo === 'string' ? [{
      id: section.id,
      title: section.titulo,
      instructions: typeof section.instrucciones === 'string' ? section.instrucciones : '',
      blocks: Array.isArray(section.bloques_permitidos)
        ? (section.bloques_permitidos as unknown[]).filter((block): block is string => typeof block === 'string')
        : [],
    }] : []
  ));
}
