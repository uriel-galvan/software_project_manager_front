/** Lógica pura del panel de accesos y de la sesión de quien aún no tiene acceso. */
import type { Me } from '@/types/api';
import type { HubPerson } from '@/types/access';

export type PeopleFilter = 'all' | 'pending' | 'approved' | 'revoked';

export function filterPeople(people: HubPerson[], filter: PeopleFilter): HubPerson[] {
  return filter === 'all' ? people : people.filter((person) => person.status === filter);
}

export function pendingCount(people: HubPerson[]): number {
  return people.filter((person) => person.status === 'pending').length;
}

/**
 * ¿Entró con Keycloak pero el hub aún no le da acceso? (pendiente de aprobación o revocada).
 * Quien no ha entrado (`authenticated: false`) no cuenta: a esa persona se le manda a iniciar sesión.
 */
export function isAwaitingAccess(me: Me | null): boolean {
  return me?.authenticated === true && me.status !== undefined && me.status !== 'approved';
}
