/**
 * Carga perezosa de Mermaid: la librería pesa mucho y solo esta pantalla la usa, así que se baja
 * con `import()` la primera vez que hay un diagrama que dibujar (Vite la separa en su propio chunk).
 */
import type { MermaidConfig } from 'mermaid';
import type { ThemeMode } from '@/types/ui';

export type MermaidApi = (typeof import('mermaid'))['default'];

let loading: Promise<MermaidApi> | null = null;

export function loadMermaid(): Promise<MermaidApi> {
  if (loading === null) {
    loading = import('mermaid').then((module) => module.default);
    // Si la descarga falla (red caída) el siguiente intento vuelve a pedirla.
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

/**
 * `securityLevel: 'strict'` codifica el HTML del texto del diagrama y deshabilita los clics. Es una
 * clave «segura» de Mermaid: una directiva `%%{init: …}%%` dentro del texto del hub no puede cambiarla.
 */
export function mermaidConfig(theme: ThemeMode): MermaidConfig {
  return {
    startOnLoad: false,
    securityLevel: 'strict',
    theme: theme === 'dark' ? 'dark' : 'default',
    fontFamily: 'var(--cp-ff)',
  };
}

let counter = 0;

/** Un id de elemento válido como selector CSS (`useId` trae `:` y Mermaid lo rechaza). */
export function nextDiagramId(): string {
  counter += 1;
  return `dm-diagram-${counter}`;
}
