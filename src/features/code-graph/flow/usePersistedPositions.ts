/** Posiciones que la persona arrastró: solo en su navegador, por servicio y nivel. No van en la URL ni al hub. */
import { useCallback, useState } from 'react';
import type { Point } from './layoutTypes';

const PREFIX = 'cg-flow-positions:';

function read(key: string): Record<string, Point> {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, Point>) : {};
  } catch {
    return {};
  }
}

function write(key: string, value: Record<string, Point>): void {
  try {
    if (Object.keys(value).length === 0) window.localStorage.removeItem(PREFIX + key);
    else window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Sin almacenamiento (modo privado): las posiciones valen mientras la pestaña esté abierta.
  }
}

export function usePersistedPositions(key: string): {
  positions: Record<string, Point>;
  move: (id: string, point: Point) => void;
  reset: () => void;
} {
  const [state, setState] = useState<{ key: string; positions: Record<string, Point> }>(
    () => ({ key, positions: read(key) }));
  const positions = state.key === key ? state.positions : read(key);
  const move = useCallback((id: string, point: Point): void => {
    const next = { ...read(key), [id]: point };
    write(key, next);
    setState({ key, positions: next });
  }, [key]);
  const reset = useCallback((): void => {
    write(key, {});
    setState({ key, positions: {} });
  }, [key]);
  return { positions, move, reset };
}
