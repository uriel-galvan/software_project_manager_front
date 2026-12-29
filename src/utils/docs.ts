/** Lógica pura de la pantalla de documentación: sin React, se prueba con `check:docs`. */
import type {
  DocHistoryPoint,
  DocNotesService,
  DocReviewItem,
  DocServiceStatus,
  DocStatus,
  DocUpload,
  Me,
  NoteStates,
  StaleReason,
  Unattributed,
  UnattributedReason,
  UploadStatus,
} from '@/types/api';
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

/** El comando para conectar un cliente MCP con la cuenta del hub: la persona inicia sesión con Keycloak. */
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
  return status.pending + status.pending_analysis + status.orphan_notes;
}

/** Tono del avance: lo desfasado pesa más que lo no documentado. */
export function coverageTone(status: DocServiceStatus): 'ok' | 'warn' | 'bad' {
  if (status.pending_analysis > 0 || status.documented_pct < 50) return 'bad';
  if (status.pending > 0 || status.orphan_notes > 0 || status.unverified > 0) return 'warn';
  return 'ok';
}

/** 42.5 → "42.5%"; sin decimales cuando no hacen falta; no finito → "—". */
export function formatPct(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return `${Number(value.toFixed(1))}%`;
}

type PctKey = 'documented_pct' | 'current_pct';

/** Cuánto cambió el porcentaje entre el primer y el último día; `null` si no hay dos días que comparar. */
export function trendDelta(points: readonly DocHistoryPoint[], key: PctKey): number | null {
  if (points.length < 2) return null;
  return Number((points[points.length - 1][key] - points[0][key]).toFixed(1));
}

/** "+3.5 pts", "−2 pts", "0 pts": signo explícito para que se lea de un vistazo. */
export function formatDelta(delta: number | null): string {
  if (delta === null || !Number.isFinite(delta)) return '—';
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : '';
  return `${sign}${Math.abs(delta)} pts`;
}

/**
 * Los puntos de una línea SVG (`x,y x,y…`) para un porcentaje. La escala es siempre 0–100 (no se
 * estira al rango de los datos: una subida de 1 punto no debe parecer un desplome). Con un solo día
 * queda centrado; sin días, vacío.
 */
export function sparklinePoints(
  points: readonly DocHistoryPoint[],
  key: PctKey,
  width: number,
  height: number,
): string {
  if (points.length === 0) return '';
  const clamp = (value: number): number => Math.min(100, Math.max(0, value));
  const y = (value: number): number => Number((height - (clamp(value) / 100) * height).toFixed(1));
  if (points.length === 1) return `${Number((width / 2).toFixed(1))},${y(points[0][key])}`;
  return points
    .map((point, index) => `${Number(((index / (points.length - 1)) * width).toFixed(1))},${y(point[key])}`)
    .join(' ');
}

/** Mínimo de caracteres de `reason` para confirmar (el hub exige lo mismo). */
export const MIN_CONFIRM_REASON = 10;

/** ¿Alcanza la razón escrita? Cuenta sin espacios de los bordes, como el hub. */
export function isConfirmReasonValid(reason: string, minimum = MIN_CONFIRM_REASON): boolean {
  return Array.from(reason.trim()).length >= minimum;
}

/** Las notas por revisar agrupadas por módulo: los módulos por nombre y «sin módulo» al final. */
export function groupReviewByModule(
  items: readonly DocReviewItem[],
): { module: string | null; items: DocReviewItem[] }[] {
  const groups = new Map<string | null, DocReviewItem[]>();
  for (const item of items) {
    const key = item.module ?? null;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => (a === null ? 1 : b === null ? -1 : a.localeCompare(b)))
    .map(([module, list]) => ({ module, items: list }));
}

/** Total de notas de un conteo por estado. */
export function noteTotal(states: NoteStates): number {
  return states.current + states.unverified + states.orphan;
}

/** Clave i18n del motivo por el que los cambios sin atribuir no traen número. */
export function unattributedReasonKey(reason: UnattributedReason): string {
  return `DOCS.UNATTR_REASON_${reason.toUpperCase()}`;
}

/** Tono del contador de cambios sin atribuir: desconocido no es «bien», 0 sí, y cualquier cambio avisa. */
export function unattributedTone(value: Unattributed): 'ok' | 'warn' | 'unknown' {
  if (value.status === 'unknown') return 'unknown';
  return value.count > 0 ? 'warn' : 'ok';
}

/** El texto corto del contador en la tabla: el número, o «?» cuando no se sabe (nunca 0). */
export function unattributedCell(value: Unattributed): string {
  return value.status === 'known' ? String(value.count) : '?';
}

/** Las notas del servicio `slug` en la respuesta de `/doc-status/`, o `undefined`. */
export function notesOf(status: DocStatus | null | undefined, slug: string): DocNotesService | undefined {
  return status?.notes?.services.find((entry) => entry.service === slug);
}

/** Quien confirma necesita permiso de escritura en el repo del servicio (el hub vuelve a comprobarlo). */
export function canConfirmService(me: Me | null, slug: string, allSlugs: readonly string[]): boolean {
  return documentableServices(me, allSlugs).includes(slug);
}

/** Clave i18n del motivo de desfase (contrato o código). */
export function staleReasonKey(reason: StaleReason): string {
  return reviewReasonKey(reason);
}

/** Los motivos que no vienen del código sino de una persona o agente (fases G y H). */
const MANUAL_REASON_KEYS: Readonly<Record<string, string>> = {
  'agent:invalidated': 'DOCS.REASON_INVALIDATED',
  'version:restored': 'DOCS.REASON_RESTORED',
};

/**
 * Clave i18n de por qué una nota está por revisar. Además de `contract` y `code`, la nota de módulo
 * trae `new_endpoint`: un endpoint que ella nunca revisó (no es un cambio de código).
 */
export function reviewReasonKey(reason: string): string {
  if (reason === 'contract') return 'DOCS.REASON_CONTRACT';
  if (Object.hasOwn(MANUAL_REASON_KEYS, reason)) return MANUAL_REASON_KEYS[reason] ?? 'DOCS.REASON_CODE';
  if (reason === 'new_endpoint') return 'DOCS.REVIEW_NEW_ENDPOINT';
  return 'DOCS.REASON_CODE';
}

/** ¿Es la nota de módulo? Su slug termina en `--modulo` (`<modulo>--modulo`). */
export function isModuleNoteSlug(slug: string): boolean {
  return slug.endsWith('--modulo');
}

/** Los primeros caracteres de un commit, o vacío. */
export function shortCommit(commit: string | undefined): string {
  return (commit ?? '').slice(0, 7);
}
