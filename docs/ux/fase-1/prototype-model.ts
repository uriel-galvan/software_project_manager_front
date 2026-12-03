import type { Me } from '../../../src/types/api';
import { canDocumentService, canManageService, isHubAdmin } from '../../../src/utils/permissions';
import fixtures from './access-fixtures.json';

export type View = 'services' | 'service' | 'endpoint' | 'technical' | 'module' | 'note' | 'manuals' | 'manual' | 'templates' | 'template' | 'manage' | 'admin';
export type PreviewState = 'ready' | 'loading' | 'empty' | 'error' | 'forbidden';
export interface Route { view: View; env: string; service: string; tab: string; q: string; team: string; sort: string }
export interface Service { name: string; slug: string; team: string; endpoints: number; hasRecentReport: boolean }
export interface Capabilities { canManage: boolean; canDocument: boolean; canManageHub: boolean }
export interface ScreenProps { route: Route; capabilities: Capabilities; onFilter: (key: string, value: string) => void }
export const services: Service[] = [
  { name: 'Help Desk', slug: 'helpdesk', team: 'support', endpoints: 131, hasRecentReport: true },
  { name: 'Registry Hub', slug: 'software-manager', team: 'platform', endpoints: 11, hasRecentReport: true },
  { name: 'Apps', slug: 'apps', team: 'applications', endpoints: 317, hasRecentReport: false },
];
export function readRoute(): Route {
  const params = new URLSearchParams(location.hash.slice(1));
  return { view: (params.get('view') || 'services') as View, env: params.get('env') || 'dev', service: params.get('service') || 'helpdesk', tab: params.get('tab') || '', q: params.get('q') || '', team: params.get('team') || '', sort: params.get('sort') || 'name' };
}
export function href(view: View, extras: Partial<Route> = {}): string {
  const current = readRoute();
  const params = new URLSearchParams({ view, env: current.env, service: current.service, ...extras });
  return `#${params}`;
}
export function selectedService(route: Route): Service { return services.find(service => service.slug === route.service) || services[0]; }
export function resolveCapabilities(access: keyof typeof fixtures, service: string): Capabilities {
  const me: Me = fixtures[access];
  return { canManage: canManageService(me, service), canDocument: canDocumentService(me, service), canManageHub: isHubAdmin(me) };
}
export function areaFor(view: View): string {
  if (['technical', 'endpoint', 'module', 'note'].includes(view)) return 'technical';
  if (['manuals', 'manual', 'templates', 'template'].includes(view)) return 'manuals';
  if (view === 'manage') return 'manage';
  return 'services';
}
