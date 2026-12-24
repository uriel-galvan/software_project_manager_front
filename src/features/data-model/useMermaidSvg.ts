/**
 * Convierte el texto de un diagrama en SVG con Mermaid. El SVG que sale de aquí es lo ÚNICO que se
 * inserta como HTML en la pantalla, y solo después de haber pasado por Mermaid con nivel `strict`.
 */
import { useEffect, useState } from 'react';
import type { ThemeMode } from '@/types/ui';
import { loadMermaid, mermaidConfig, nextDiagramId } from './mermaidLoader';

export type MermaidState =
  | { status: 'loading' }
  | { status: 'ready'; svg: string }
  | { status: 'error'; message: string };

export function useMermaidSvg(source: string, theme: ThemeMode): MermaidState {
  const [state, setState] = useState<MermaidState>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    const id = nextDiagramId();
    setState({ status: 'loading' });
    loadMermaid()
      .then(async (mermaid) => {
        mermaid.initialize(mermaidConfig(theme));
        return mermaid.render(id, source);
      })
      .then(({ svg }) => {
        if (alive) setState({ status: 'ready', svg });
      })
      .catch((cause: unknown) => {
        // Mermaid puede dejar su contenedor temporal en el documento cuando el texto no se pudo dibujar.
        document.getElementById(`d${id}`)?.remove();
        if (alive) setState({ status: 'error', message: cause instanceof Error ? cause.message : String(cause) });
      });
    return () => {
      alive = false;
    };
  }, [source, theme]);

  return state;
}
