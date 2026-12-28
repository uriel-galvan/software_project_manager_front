/** Cuántas personas esperan aprobación: alimenta la insignia del menú. Solo se pide si quien mira administra el hub. */
import { useEffect } from 'react';
import { fetchPeople } from '@/api/access.api';
import { useAsync } from '@/hooks/useAsync';
import { pendingCount } from '@/utils/access';

const CHANGED_EVENT = 'hub:people-changed';

/** Avisa al menú de que una aprobación o revocación cambió la lista. */
export function announcePeopleChanged(): void {
  window.dispatchEvent(new Event(CHANGED_EVENT));
}

export function usePendingPeople(enabled: boolean): number {
  const people = useAsync((signal) => (enabled ? fetchPeople(signal) : Promise.resolve([])), [enabled]);
  const { reload } = people;
  useEffect(() => {
    window.addEventListener(CHANGED_EVENT, reload);
    return () => window.removeEventListener(CHANGED_EVENT, reload);
  }, [reload]);
  return enabled && people.data ? pendingCount(people.data) : 0;
}
