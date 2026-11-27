/** Lógica pura de la pantalla de documentación: sin React, se prueba con `check:docs`. */
import type { DocUpload, Me, UploadStatus, DocServiceStatus, StaleReason } from '@/types/api';
import { PERMISSION } from './permissions';

/** Una carga sigue en curso mientras no sea `done` ni `error`. */
export function isUploadActive(status: UploadStatus): boolean {
  return status === 'pending' || status === 'processing';
}

/** 1 536 000 → "1.5 MB". */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace(/\.0$/, '')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`;
}

export interface UploadSummary {
  created: number;
  updated: number;
  unchanged: number;
  skipped: number;
  endpointsCreated: number;
  retired: number;
}

/** Las cifras que importan de un reporte; cero si la carga aún no tiene. */
export function summarizeUpload(upload: DocUpload): UploadSummary {
  const report = upload.regd17_report ?? {};
  return {
    created: report.notes?.created ?? 0,
    updated: report.notes?.updated ?? 0,
    unchanged: report.notes?.unchanged ?? 0,
    skipped: report.notes?.skipped?.length ?? 0,
    endpointsCreated: report.manifest?.endpoints?.created ?? 0,
    retired: report.retired ?? 0,
  };
}

/** Los servicios donde esta sesión puede escribir: administra, o todos con el hub abierto. */
export function manageableServices(me: Me | null, allSlugs: readonly string[]): string[] {
  if (!me?.authenticated) return [...allSlugs];
  if (me.permissions?.includes(PERMISSION.HUB_ADMIN)) return [...allSlugs];
  const caps = me.services ?? {};
  return allSlugs.filter((slug) => caps[slug]?.includes(PERMISSION.SERVICE_MANAGE));
}

/**
 * Los servicios donde esta sesión puede ENTREGAR documentación: quien tiene permiso de
 * escritura en el repo (no hace falta administrarlo), o todos con el hub abierto.
 */
export function documentableServices(me: Me | null, allSlugs: readonly string[]): string[] {
  if (!me?.authenticated) return [...allSlugs];
  if (me.permissions?.includes(PERMISSION.HUB_ADMIN)) return [...allSlugs];
  const caps = me.services ?? {};
  return allSlugs.filter((slug) => caps[slug]?.includes(PERMISSION.SERVICE_DOCUMENT));
}

/** El comando para conectar un cliente MCP SIN token: la persona autoriza con GitHub. */
export function mcpConnectCommand(hubUrl: string): string {
  const base = hubUrl.replace(/\/+$/, '');
  return `claude mcp add --transport http --scope user registry-hub ${base}/services/apis/mcp/`;
}

/** La misma URL de repo vista de dos maneras: `github.com/org/repo`, en minúsculas. */
export function repoKey(url: string): string {
  let key = url.trim();
  const ssh = /^(?:ssh:\/\/)?git@([^:/]+)[:/](.+)$/.exec(key);
  key = ssh ? `${ssh[1]}/${ssh[2]}` : key.replace(/^[a-z+]+:\/\//i, '').split('@').pop() ?? '';
  return key.split('?')[0].split('#')[0].replace(/\/+$/, '').replace(/\.git$/, '').toLowerCase();
}

/** El servicio dueño de un repo, o `undefined`. */
export function serviceForRepo<T extends { reg_repo_url: string }>(
  services: readonly T[],
  repoUrl: string,
): T | undefined {
  const wanted = repoKey(repoUrl);
  if (!wanted) return undefined;
  return services.find((service) => repoKey(service.reg_repo_url) === wanted);
}

/** El comando para conectar un cliente MCP con escritura, con el token recién emitido. */
export function mcpAddCommand(hubUrl: string, token: string): string {
  const base = hubUrl.replace(/\/+$/, '');
  return (
    `claude mcp add --transport http --scope user registry-hub ` +
    `${base}/services/apis/mcp/ --header "Authorization: Bearer ${token}"`
  );
}

/** Lo que pide atención en un servicio: sin nota, desfasado o con notas huérfanas. */
export function attentionCount(status: DocServiceStatus): number {
  return status.pending + status.stale + status.orphan_notes;
}

/** Tono del porcentaje de cobertura: lo desfasado pesa más que lo no documentado. */
export function coverageTone(status: DocServiceStatus): 'ok' | 'warn' | 'bad' {
  if (status.stale > 0 || status.coverage_pct < 50) return 'bad';
  if (status.pending > 0 || status.orphan_notes > 0 || status.unverified > 0) return 'warn';
  return 'ok';
}

/** Clave i18n del motivo de desfase (contrato o código). */
export function staleReasonKey(reason: StaleReason): string {
  return reason === 'contract' ? 'DOCS.REASON_CONTRACT' : 'DOCS.REASON_CODE';
}

/** Los primeros caracteres de un commit, o vacío. */
export function shortCommit(commit: string | undefined): string {
  return (commit ?? '').slice(0, 7);
}
