/**
 * Si la guía «¿Cómo leer esta pantalla?» se muestra abierta. Abierta la primera vez; si la persona la cierra, el
 * navegador lo recuerda. Sin almacenamiento disponible (modo privado estricto) solo dura la visita.
 */
import { useCallback, useState } from 'react';

const STORAGE_KEY = 'hub.codegraph.guide';
const CLOSED = 'closed';

function readIsOpen(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== CLOSED;
  } catch {
    return true;
  }
}

export function useGuidePreference(): [boolean, (isOpen: boolean) => void] {
  const [isOpen, setIsOpen] = useState<boolean>(readIsOpen);
  const update = useCallback((next: boolean): void => {
    setIsOpen(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'open' : CLOSED);
    } catch {
      // Sin almacenamiento: la preferencia dura lo que dure la página.
    }
  }, []);
  return [isOpen, update];
}
