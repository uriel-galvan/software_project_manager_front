/**
 * Pruebas de la lógica pura de la pantalla de documentación. No necesitan hub:
 * `npm run check:docs`. Lo que no se prueba aquí (los componentes) lo cubre el
 * tipado y la prueba de punta a punta contra un hub.
 */
import assert from 'node:assert/strict';
import { errorMessageOf, readCookie } from '../src/api/client';
import { parseHash, routeToHash } from '../src/hooks/useHashRoute';
import {
  MIN_CONFIRM_REASON,
  attentionCount,
  canConfirmService,
  coverageTone,
  documentableServices,
  formatBytes,
  formatDelta,
  formatPct,
  groupReviewByModule,
  isConfirmReasonValid,
  isModuleNoteSlug,
  isUploadActive,
  manageableServices,
  mcpAddCommand,
  mcpConnectCommand,
  noteTotal,
  notesOf,
  repoKey,
  reviewReasonKey,
  serviceForRepo,
  shortCommit,
  sparklinePoints,
  staleReasonKey,
  summarizeUpload,
  trendDelta,
  unattributedCell,
  unattributedReasonKey,
  unattributedTone,
} from '../src/utils/docs';
import { AUTO_LOGIN_COOLDOWN_MS, loginErrorOf, shouldAutoLogin } from '../src/utils/session';
import type {
  DocHistoryPoint,
  DocReviewItem,
  DocServiceStatus,
  DocStatus,
  DocUpload,
  Me,
  Unattributed,
} from '../src/types/api';

let failures = 0;
function test(name: string, body: () => void): void {
  try {
    body();
    console.log(`  ok   ${name}`);
  } catch (error) {
    failures += 1;
    console.log(`  FAIL ${name}\n       ${(error as Error).message.split('\n')[0]}`);
  }
}

const upload = (over: Partial<DocUpload> = {}): DocUpload => ({
  regd17_index: 1,
  service: 'billing',
  regd17_environment: 'dev',
  regd17_mode: 'merge',
  regd17_source: 'http',
  regd17_by: 'ana',
  regd17_filename: 'e.zip',
  regd17_size: 10,
  regd17_status: 'done',
  regd17_report: {},
  regd17_error: '',
  regd17_created_at: '2026-11-24T00:00:00Z',
  regd17_finished_at: null,
  ...over,
});

console.log('cliente');
test('lee la cookie CSRF del hub entre otras', () => {
  assert.equal(readCookie('a=1; hub_csrftoken=abc%3D; b=2', 'hub_csrftoken'), 'abc=');
  assert.equal(readCookie('a=1', 'hub_csrftoken'), '');
  assert.equal(readCookie('', 'hub_csrftoken'), '');
});
test('no confunde una cookie de nombre parecido', () => {
  assert.equal(readCookie('xhub_csrftoken=mala; hub_csrftoken_x=otra', 'hub_csrftoken'), '');
});
test('el texto del error sale de `error`, luego `message`, luego `detail`', () => {
  assert.equal(errorMessageOf({ status: 'error', error: 'a', message: 'b' }, 'f'), 'a');
  assert.equal(errorMessageOf({ status: 'error', message: 'b', detail: 'c' }, 'f'), 'b');
  assert.equal(errorMessageOf({ status: 'error', detail: 'c' }, 'f'), 'c');
  assert.equal(errorMessageOf({ status: 'error' }, 'f'), 'f');
  assert.equal(errorMessageOf(null, 'f'), 'f');
});

console.log('ruta');
test('la pantalla de documentación va y vuelve por el hash', () => {
  const route = parseHash('#/dev/_documentacion');
  assert.deepEqual(route, { screen: 'docs', env: 'dev' });
  assert.equal(routeToHash(route), '/dev/_documentacion');
});
test('las rutas anteriores siguen igual', () => {
  assert.deepEqual(parseHash('#/prod/_estados'), { screen: 'states', env: 'prod' });
  assert.equal(parseHash('#/dev/services/crm').screen, 'service');
});

console.log('utilidades');
test('formatea bytes', () => {
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2 MB');
  assert.equal(formatBytes(-1), '—');
});
test('una carga está activa hasta que termina o falla', () => {
  assert.equal(isUploadActive('pending'), true);
  assert.equal(isUploadActive('processing'), true);
  assert.equal(isUploadActive('done'), false);
  assert.equal(isUploadActive('error'), false);
});
test('resume un reporte, y uno vacío da ceros', () => {
  assert.deepEqual(summarizeUpload(upload()), {
    created: 0,
    updated: 0,
    unchanged: 0,
    skipped: 0,
    endpointsCreated: 0,
    retired: 0,
  });
  const full = upload({
    regd17_report: {
      manifest: { result: 'created', endpoints: { created: 334, updated: 0, retired: 0 } },
      notes: {
        created: 5,
        updated: 2,
        unchanged: 1,
        proposed: 0,
        skipped: ['a', 'b'],
        linked: 4,
        unlinked: 1,
        not_in_ast: [],
        undocumented_ast: 0,
      },
      retired: 3,
    },
  });
  assert.deepEqual(summarizeUpload(full), {
    created: 5,
    updated: 2,
    unchanged: 1,
    skipped: 2,
    endpointsCreated: 334,
    retired: 3,
  });
});
test('reconoce la misma URL de repo escrita de varias formas', () => {
  const same = [
    'https://github.com/PortalGitTECC/ASCEND_Apps',
    'https://github.com/portalgittecc/ascend_apps/',
    'git@github.com:PortalGitTECC/ASCEND_Apps.git',
    'ssh://git@github.com/PortalGitTECC/ASCEND_Apps.git',
    'https://user:token@github.com/PortalGitTECC/ASCEND_Apps.git?x=1#y',
  ].map(repoKey);
  assert.deepEqual([...new Set(same)], ['github.com/portalgittecc/ascend_apps']);
  assert.equal(repoKey('  '), '');
});
test('encuentra el servicio de un repo, y ninguno si no hay', () => {
  const services = [
    { reg_slug: 'apps', reg_repo_url: 'https://github.com/PortalGitTECC/ASCEND_Apps' },
    { reg_slug: 'stripe', reg_repo_url: '' },
  ];
  assert.equal(
    serviceForRepo(services, 'git@github.com:portalgittecc/ascend_apps.git')?.reg_slug,
    'apps',
  );
  assert.equal(serviceForRepo(services, 'https://github.com/otro/repo'), undefined);
  assert.equal(serviceForRepo(services, ''), undefined);
});
test('qué servicios puede administrar cada sesión', () => {
  const all = ['apps', 'helpdesk', 'stripe'];
  const anon: Me = { authenticated: false };
  const admin: Me = { authenticated: true, permissions: ['HUB.ADMIN'] };
  const repoAdmin: Me = {
    authenticated: true,
    permissions: [],
    services: { helpdesk: ['SERVICE.READ', 'SERVICE.MANAGE'], apps: ['SERVICE.READ'] },
  };
  assert.deepEqual(manageableServices(null, all), all); // hub abierto: sin login
  assert.deepEqual(manageableServices(anon, all), all);
  assert.deepEqual(manageableServices(admin, all), all);
  assert.deepEqual(manageableServices(repoAdmin, all), ['helpdesk']);
  assert.deepEqual(manageableServices({ authenticated: true }, all), []);
});
test('el comando para conectar un cliente MCP lleva el token y no duplica barras', () => {
  assert.equal(
    mcpAddCommand('http://10.4.1.2:8002/', 'TOK'),
    'claude mcp add --transport http --scope user registry-hub ' +
      'http://10.4.1.2:8002/services/apis/mcp/ --header "Authorization: Bearer TOK"',
  );
});

const status = (over: Partial<DocServiceStatus> = {}): DocServiceStatus => ({
  service: 'billing',
  total: 10,
  documented: 10,
  pending: 0,
  stale: 0,
  unverified: 0,
  current: 10,
  orphan_notes: 0,
  pending_analysis: 0,
  documented_pct: 100,
  current_pct: 100,
  unattributed: { status: 'unknown', reason: 'no_head', message: '' },
  ...over,
});
test('lo que pide atención suma sin nota, desfasadas y huérfanas', () => {
  assert.equal(attentionCount(status()), 0);
  assert.equal(attentionCount(status({ pending: 2, stale: 3, orphan_notes: 1 })), 6);
});
test('el tono de cobertura: lo desfasado pesa más que lo no documentado', () => {
  assert.equal(coverageTone(status()), 'ok');
  assert.equal(coverageTone(status({ pending: 1, documented_pct: 90 })), 'warn');
  assert.equal(coverageTone(status({ unverified: 4 })), 'warn');
  assert.equal(coverageTone(status({ stale: 1 })), 'bad');
  assert.equal(coverageTone(status({ documented_pct: 40, pending: 6 })), 'bad');
});

console.log('avance (fase 8)');
const point = (date: string, documented_pct: number, current_pct: number): DocHistoryPoint => ({
  service: 'billing',
  environment: 'dev',
  date,
  total: 10,
  documented: 5,
  current: 2,
  pending_analysis: 1,
  unverified: 2,
  undocumented: 5,
  documented_pct,
  current_pct,
});
test('el porcentaje se lee sin decimales de más y sin inventar nada', () => {
  assert.equal(formatPct(42.5), '42.5%');
  assert.equal(formatPct(100), '100%');
  assert.equal(formatPct(33.333), '33.3%');
  assert.equal(formatPct(0), '0%');
  assert.equal(formatPct(Number.NaN), '—');
});
test('la tendencia compara el primer y el último día; con menos de dos no hay tendencia', () => {
  const days = [point('2026-11-25', 40, 10), point('2026-11-26', 50, 12), point('2026-11-27', 55.5, 30)];
  assert.equal(trendDelta(days, 'documented_pct'), 15.5);
  assert.equal(trendDelta(days, 'current_pct'), 20);
  assert.equal(trendDelta([days[0]], 'documented_pct'), null);
  assert.equal(trendDelta([], 'current_pct'), null);
});
test('la diferencia lleva signo explícito', () => {
  assert.equal(formatDelta(3.5), '+3.5 pts');
  assert.equal(formatDelta(-2), '−2 pts');
  assert.equal(formatDelta(0), '0 pts');
  assert.equal(formatDelta(null), '—');
});
test('la línea de la tendencia usa siempre la escala 0–100', () => {
  const days = [point('a', 0, 0), point('b', 50, 25), point('c', 100, 100)];
  assert.equal(sparklinePoints(days, 'documented_pct', 100, 40), '0,40 50,20 100,0');
  assert.equal(sparklinePoints(days, 'current_pct', 100, 40), '0,40 50,30 100,0');
  // una subida pequeña no se estira al rango de los datos
  assert.equal(
    sparklinePoints([point('a', 50, 0), point('b', 51, 0)], 'documented_pct', 10, 100),
    '0,50 10,49',
  );
});
test('la línea de un solo día queda al centro y sin días no hay línea', () => {
  assert.equal(sparklinePoints([point('a', 25, 0)], 'documented_pct', 100, 40), '50,30');
  assert.equal(sparklinePoints([], 'documented_pct', 100, 40), '');
});
test('un porcentaje fuera de rango no se sale del dibujo', () => {
  assert.equal(
    sparklinePoints([point('a', 150, 0), point('b', -5, 0)], 'documented_pct', 10, 10),
    '0,0 10,10',
  );
});
test('confirmar vigente pide una razón de al menos 10 caracteres sin contar espacios de los bordes', () => {
  assert.equal(isConfirmReasonValid(''), false);
  assert.equal(isConfirmReasonValid('   corto   '), false);
  assert.equal(isConfirmReasonValid('1234567890'), true);
  assert.equal(isConfirmReasonValid('  1234567890  '), true);
  assert.equal(MIN_CONFIRM_REASON, 10);
});
test('las notas por revisar se agrupan por módulo y «sin módulo» queda al final', () => {
  const item = (slug: string, module: string | null): DocReviewItem => ({
    slug,
    module,
    note_state: 'pending_review',
  });
  const groups = groupReviewByModule([
    item('a', null),
    item('b', 'pagos'),
    item('c', 'facturas'),
    item('d', 'pagos'),
  ]);
  assert.deepEqual(
    groups.map((g) => [g.module, g.items.map((i) => i.slug)]),
    [['facturas', ['c']], ['pagos', ['b', 'd']], [null, ['a']]],
  );
  assert.deepEqual(groupReviewByModule([]), []);
});
test('el total de notas suma los cuatro estados', () => {
  assert.equal(noteTotal({ current: 1, pending_review: 2, unverified: 3, orphan: 4 }), 10);
});
test('cambios sin atribuir: desconocido nunca se muestra como cero', () => {
  const unknown: Unattributed = { status: 'unknown', reason: 'no_reach', message: 'x' };
  const none: Unattributed = {
    status: 'known', count: 0, files: [], truncated: false, documented_commit: 'a', head_commit: 'b',
  };
  const some: Unattributed = { ...none, count: 3, files: ['a.py', 'b.py', 'c.py'] };
  assert.equal(unattributedCell(unknown), '?');
  assert.equal(unattributedCell(none), '0');
  assert.equal(unattributedCell(some), '3');
  assert.equal(unattributedTone(unknown), 'unknown');
  assert.equal(unattributedTone(none), 'ok');
  assert.equal(unattributedTone(some), 'warn');
});
test('cada motivo de «desconocido» tiene su clave i18n', () => {
  assert.equal(unattributedReasonKey('no_head'), 'DOCS.UNATTR_REASON_NO_HEAD');
  assert.equal(unattributedReasonKey('no_diff'), 'DOCS.UNATTR_REASON_NO_DIFF');
  assert.equal(unattributedReasonKey('no_reach'), 'DOCS.UNATTR_REASON_NO_REACH');
  assert.equal(unattributedReasonKey('outdated'), 'DOCS.UNATTR_REASON_OUTDATED');
});
test('el motivo de una nota por revisar: contrato, código o endpoint nuevo (de la nota de módulo)', () => {
  assert.equal(reviewReasonKey('contract'), 'DOCS.REASON_CONTRACT');
  assert.equal(reviewReasonKey('code'), 'DOCS.REASON_CODE');
  // un endpoint nuevo NO es «cambió el código»: antes caía en ese texto por defecto
  assert.equal(reviewReasonKey('new_endpoint'), 'DOCS.REVIEW_NEW_ENDPOINT');
});
test('la nota de módulo se reconoce por su slug', () => {
  assert.equal(isModuleNoteSlug('billing/facturas--modulo'), true);
  assert.equal(isModuleNoteSlug('billing/facturas--get-lista'), false);
  assert.equal(isModuleNoteSlug('billing/modulo'), false);
});
test('las notas de un servicio se buscan por su slug', () => {
  const states = { current: 0, pending_review: 0, unverified: 0, orphan: 0 };
  const entry = {
    service: 'billing',
    modules: [],
    without_module: 0,
    without_module_states: states,
    endpoint_notes: 0,
    endpoint_note_states: states,
    modules_total: 0,
    modules_with_note: 0,
    modules_without_note: 0,
    other_notes: {},
  };
  const docStatus: DocStatus = { environment: 'dev', services: [], notes: { services: [entry], unserviced: {} } };
  assert.equal(notesOf(docStatus, 'billing')?.service, 'billing');
  assert.equal(notesOf(docStatus, 'otro'), undefined);
  assert.equal(notesOf(null, 'billing'), undefined);
  assert.equal(notesOf({ environment: 'dev', services: [] }, 'billing'), undefined);
});
test('confirmar vigente: quien escribe en el repo sí, quien solo lee no; sin login (hub abierto) sí', () => {
  const all = ['billing', 'stripe'];
  const writer: Me = {
    authenticated: true,
    services: { billing: ['SERVICE.READ', 'SERVICE.DOCUMENT'], stripe: ['SERVICE.READ'] },
  };
  assert.equal(canConfirmService(writer, 'billing', all), true);
  assert.equal(canConfirmService(writer, 'stripe', all), false);
  assert.equal(canConfirmService({ authenticated: true, permissions: ['HUB.ADMIN'] }, 'stripe', all), true);
  assert.equal(canConfirmService(null, 'billing', all), true);
});
test('el motivo de desfase tiene su clave i18n y el commit se acorta', () => {
  assert.equal(staleReasonKey('contract'), 'DOCS.REASON_CONTRACT');
  assert.equal(staleReasonKey('code'), 'DOCS.REASON_CODE');
  assert.equal(shortCommit('0123456789abcdef'), '0123456');
  assert.equal(shortCommit(undefined), '');
});

test('quién puede entregar documentación: escribir en el repo basta, administrar no hace falta', () => {
  const all = ['helpdesk', 'apps', 'global'];
  const writer: Me = {
    authenticated: true,
    login: 'ana',
    services: { helpdesk: ['SERVICE.DOCUMENT', 'SERVICE.READ'], apps: ['SERVICE.READ'] },
  };
  const admin: Me = { authenticated: true, login: 'jefa', permissions: ['HUB.ADMIN'] };
  assert.deepEqual(documentableServices(writer, all), ['helpdesk']);
  assert.deepEqual(manageableServices(writer, all), []); // escribir no es administrar
  assert.deepEqual(documentableServices(admin, all), all);
  assert.deepEqual(documentableServices(null, all), all);
  assert.deepEqual(documentableServices({ authenticated: true }, all), []);
});
test('el comando para conectar sin token no lleva cabecera ni duplica barras', () => {
  assert.equal(
    mcpConnectCommand('http://hub.test:8001/'),
    'claude mcp add --transport http --scope user registry-hub http://hub.test:8001/services/apis/mcp/',
  );
});

test('el error de login que trae la URL: solo los conocidos', () => {
  assert.equal(loginErrorOf('?login_error=github'), 'github');
  assert.equal(loginErrorOf('?x=1&login_error=denied'), 'denied');
  assert.equal(loginErrorOf('?login_error=<script>'), null);
  assert.equal(loginErrorOf(''), null);
});
test('login automático: solo sin sesión, sin error previo y sin intento reciente', () => {
  const base = {
    isKnown: true,
    isAuthenticated: false,
    isSuppressed: false,
    search: '',
    lastAttemptAt: null,
    now: 1_000_000,
  };
  assert.equal(shouldAutoLogin(base), true);
  assert.equal(shouldAutoLogin({ ...base, isSuppressed: true }), false);      // cerró sesión a propósito
  assert.equal(shouldAutoLogin({ ...base, isKnown: false }), false);          // el hub aún no respondió
  assert.equal(shouldAutoLogin({ ...base, isAuthenticated: true }), false);   // sesión vigente: no repetir
  assert.equal(shouldAutoLogin({ ...base, search: '?login_error=github' }), false);
  assert.equal(shouldAutoLogin({ ...base, lastAttemptAt: base.now - 1000 }), false);
  assert.equal(
    shouldAutoLogin({ ...base, lastAttemptAt: base.now - AUTO_LOGIN_COOLDOWN_MS - 1 }),
    true,
  );
});

if (failures > 0) {
  console.log(`\n${failures} fallo(s)`);
  process.exit(1);
}
console.log('\ntodo bien');
