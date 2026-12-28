/** «Requiere atención» de Inicio: lo que una administradora debería mirar primero, derivado de datos que el hub ya entrega. */
import type { ServiceSummary, UnresolvedHost } from '@/types/api';
import type { ServiceRow } from '@/types/ui';

export type AttentionKind = 'noReporting' | 'hosts' | 'noTeam' | 'noData';
export type AttentionTone = 'error' | 'warning' | 'info';

export interface AttentionItem {
  kind: AttentionKind;
  tone: AttentionTone;
  count: number;
  /** Nombres que se muestran en el texto (servicios o hosts). */
  names: string[];
  /** Slugs de los servicios implicados; vacío para los hosts, que aún no son servicios. */
  slugs: string[];
}

/** Servicios con datos pero sin equipo: sin él no hay a quién preguntar. */
export function rowsWithoutTeam(rows: readonly ServiceRow[]): ServiceRow[] {
  return rows.filter((row) => !row.team.trim());
}

/** Registrados en el hub pero sin fila en el catálogo del entorno: aún no mandan nada. */
export function registeredWithoutData(rows: readonly ServiceRow[], services: readonly ServiceSummary[]): ServiceSummary[] {
  const present = new Set(rows.map((row) => row.slug));
  return services.filter((service) => !present.has(service.reg_slug));
}

export function attentionItems(
  rows: readonly ServiceRow[],
  hosts: readonly UnresolvedHost[],
  services: readonly ServiceSummary[],
): AttentionItem[] {
  const silent = rows.filter((row) => row.health.status === 'no_reporting');
  const noTeam = rowsWithoutTeam(rows);
  const noData = registeredWithoutData(rows, services);
  const items: AttentionItem[] = [
    { kind: 'noReporting', tone: 'error', count: silent.length, names: silent.map((row) => row.name), slugs: silent.map((row) => row.slug) },
    { kind: 'hosts', tone: 'warning', count: hosts.length, names: hosts.map((host) => host.host), slugs: [] },
    { kind: 'noTeam', tone: 'warning', count: noTeam.length, names: noTeam.map((row) => row.name), slugs: noTeam.map((row) => row.slug) },
    { kind: 'noData', tone: 'info', count: noData.length, names: noData.map((service) => service.reg_slug), slugs: noData.map((service) => service.reg_slug) },
  ];
  return items.filter((item) => item.count > 0);
}

/** Primeros nombres para una frase y cuántos quedan fuera («a, b, c y 2 más»). */
export function namesPreview(names: readonly string[], max = 3): { shown: string[]; more: number } {
  return { shown: names.slice(0, max), more: Math.max(0, names.length - max) };
}
