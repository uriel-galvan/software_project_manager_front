/**
 * El catálogo a veces trae textos provisionales como dato real
 * ("TODO: confirmar el equipo dueño del servicio"). No son información del servicio:
 * se muestran como "sin dato" en las vistas de lectura. Los formularios de administración
 * conservan el valor original para que alguien pueda corregirlo.
 */
const PLACEHOLDER = /^\s*(todo\b|por confirmar\b)/i;

export function isPlaceholderText(value: string | null | undefined): boolean {
  return Boolean(value && PLACEHOLDER.test(value));
}

/** Devuelve el texto, o cadena vacía si es provisional o no existe. */
export function cleanPlaceholder(value: string | null | undefined): string {
  return !value || isPlaceholderText(value) ? '' : value;
}
