/** Hook que distribuye un conjunto de nodos y flechas con ELK y avisa mientras calcula o si falla. */
import { useEffect, useMemo, useState } from 'react';
import type { LayoutInput, LayoutResult } from './layoutTypes';

export interface FlowLayoutState {
  layout: LayoutResult | null;
  /** Identifica esta distribución: cambia solo cuando cambia la estructura. */
  key: string;
  isLoading: boolean;
  error: Error | null;
}

async function compute(input: LayoutInput): Promise<LayoutResult> {
  return (await import('./elkLayout')).layoutWithElk(input);
}

/** La distribución solo se recalcula cuando cambia la estructura (qué nodos y qué flechas), no al elegir un módulo. */
export function useFlowLayout(input: LayoutInput): FlowLayoutState {
  const signature = useMemo(() => [
    input.nodes.map((node) => `${node.id}:${node.width}`).join(','),
    input.edges.map((edge) => edge.id).join(','),
  ].join('|'), [input]);
  const [state, setState] = useState<Omit<FlowLayoutState, 'key'> & { signature: string }>(
    { layout: null, isLoading: true, error: null, signature: '' });

  useEffect(() => {
    let isCurrent = true;
    compute(input)
      .then((layout) => { if (isCurrent) setState({ layout, isLoading: false, error: null, signature }); })
      .catch((cause: unknown) => {
        if (isCurrent) {
          setState({ layout: null, isLoading: false, error: cause instanceof Error ? cause : new Error(String(cause)), signature });
        }
      });
    return () => { isCurrent = false; };
    // `input` cambia de identidad en cada render; lo que importa es su estructura (`signature`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const isStale = state.signature !== signature;
  return {
    layout: isStale ? null : state.layout, key: signature, isLoading: isStale || state.isLoading,
    error: isStale ? null : state.error,
  };
}
