import { useEffect, useState } from 'react';

/** El valor de un campo de texto que solo se manda a la URL (y al hub) cuando la persona deja de escribir. */
export function useDebounced(value: string, onSettled: (value: string) => void, delay = 300): [string, (value: string) => void] {
  const [draft, setDraft] = useState<string>(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft === value) return undefined;
    const timer = window.setTimeout(() => onSettled(draft), delay);
    return () => window.clearTimeout(timer);
    // `onSettled` cambia en cada render; solo importa lo que se escribió.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, value, delay]);
  return [draft, setDraft];
}
