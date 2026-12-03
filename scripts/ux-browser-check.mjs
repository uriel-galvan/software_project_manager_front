/** Validación del frontend real con API interceptada; no realiza escrituras reales. */
import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { installUxFixtures } from './ux-fixtures.mjs';

const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE || path.join(tmpdir(), 'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const output = 'docs/ux/implementacion';
await mkdir(`${output}/despues`, { recursive: true });
await mkdir(`${output}/fallas`, { recursive: true });
const results = [];
const errors = [];
const base = process.env.APP_URL || 'http://localhost:5174';
const es = JSON.parse(await readFile('src/i18n/locales/es.json', 'utf8'));

/** @param {import('playwright').Page} page @param {string} route @returns {Promise<void>} */
async function open(page, route = '/dev/services') { await page.goto(`${base}/#${route}`); await page.locator('#hub-main').waitFor(); }
/** @param {string} name @param {(page:import('playwright').Page, control:Awaited<ReturnType<typeof installUxFixtures>>) => Promise<void>} run @param {Parameters<typeof installUxFixtures>[1]} options @returns {Promise<void>} */
async function test(name, run, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'es-MX' });
  const page = await context.newPage(); page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push({ test: name, message: error.message }));
  const control = await installUxFixtures(page, options);
  try { await run(page, control); results.push({ name, status: 'passed' }); process.stdout.write(`PASS ${name}\n`); }
  catch (error) { results.push({ name, status: 'failed', error: error.message }); process.stdout.write(`FAIL ${name}: ${error.message}\n`); await page.screenshot({ path: `${output}/fallas/${results.length}.png`, fullPage: true }).catch(() => undefined); }
  await context.close();
}

await test('N01 Catálogo → servicio → endpoint y contrato, con enlaces anteriores', async page => {
  await open(page); await page.getByRole('link', { name: 'Help Desk', exact: true }).click();
  await page.getByRole('link', { name: '/api/tickets/', exact: true }).click();
  await page.getByText('Consulta documentada de tickets', { exact: true }).waitFor();
  await page.getByRole('button', { name: new RegExp(es.ENDPOINT.SECTION_CONTRACT) }).click();
  assert.match(page.url(), /tab=contract/);
});
await test('N02 Regresión: filtros de catálogo y orden sobreviven a Atrás', async page => {
  await open(page); await page.getByLabel(es.SERVICES.FILTER_NAME, { exact: true }).fill('Help');
  await page.getByLabel(es.SERVICES.ALL_TEAMS).selectOption('Soporte');
  await page.getByRole('button', { name: new RegExp(es.SERVICES.COL_ENDPOINTS) }).click();
  const url = page.url(); await page.getByRole('link', { name: 'Help Desk', exact: true }).click(); await page.goBack();
  assert.equal(page.url(), url); assert.equal(await page.getByLabel(es.SERVICES.FILTER_NAME, { exact: true }).inputValue(), 'Help');
  assert.equal(await page.getByLabel(es.SERVICES.ALL_TEAMS).inputValue(), 'Soporte');
});
await test('N03 Módulos separado de endpoints, notas desconocidas siguen disponibles', async page => {
  await open(page, '/dev/technical?section=modules');
  await page.getByRole('link', { name: 'Módulo de Atención', exact: true }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Nota del Endpoint', exact: true }).count(), 0);
  await open(page, '/dev/notes'); await page.getByRole('link', { name: 'Contenido Especial', exact: true }).waitFor();
  await page.getByLabel('Buscar en Notas Técnicas').fill('atencion'); await page.getByRole('link', { name: 'Módulo de Atención', exact: true }).waitFor();
});
await test('N04 Manuales → lectura; plantillas y versiones en su propia área', async page => {
  await open(page, '/dev/guides'); await page.getByRole('link', { name: 'Manual de Atención', exact: true }).click();
  await page.getByRole('link', { name: 'Leer Manual', exact: true }).click(); await page.locator('iframe').waitFor();
  await open(page, '/dev/templates?service=helpdesk'); await page.getByRole('link', { name: 'Plantilla Operativa', exact: true }).click();
  await page.getByRole('button', { name: es.TEMPLATES.ADD_VERSION, exact: true }).waitFor();
});
await test('N05 Perfil de consulta no ofrece administración ni edición de plantillas', async page => {
  await open(page, '/dev/services/helpdesk'); await page.getByRole('heading', { name: 'Help Desk', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: es.SERVICE.TAB_ADMIN, exact: true }).count(), 0);
  await open(page, '/dev/services/helpdesk/templates/service/operativo'); await page.getByRole('heading', { name: 'Plantilla Operativa', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: es.TEMPLATES.ADD_VERSION, exact: true }).count(), 0);
}, { readOnly: true });
await test('N06 Error de métricas no se presenta como cero y ofrece reintento', async page => {
  await open(page, '/dev/services/helpdesk'); await page.getByRole('button', { name: 'Reintentar Métricas', exact: true }).waitFor();
  const row = page.getByRole('row').filter({ has: page.getByRole('link', { name: '/api/tickets/', exact: true }) });
  assert.equal(await row.getByRole('cell').nth(4).innerText(), '—');
  assert.equal(await row.getByRole('cell').nth(5).innerText(), '—');
}, { failConsumers: true });
await test('N07 Error de consumidores no bloquea documentación ni contrato', async page => {
  await open(page, '/dev/services/helpdesk/endpoints/1'); await page.getByText('Consulta documentada de tickets', { exact: true }).waitFor();
  await page.getByRole('button', { name: new RegExp(es.ENDPOINT.SECTION_DEPS) }).click();
  await page.getByRole('button', { name: es.COMMON.RETRY, exact: true }).waitFor();
}, { failConsumers: true });
await test('N08 Detalle documentado sin resumen no se etiqueta como faltante', async page => {
  await open(page, '/dev/services/helpdesk/endpoints/1'); await page.getByText('Consulta documentada de tickets', { exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: `${es.ENDPOINT.SECTION_DOC} ${es.ENDPOINT.BADGE_MISSING}`, exact: true }).count(), 0);
});
await test('N09 Carga, error y reintento de notas', async page => {
  await open(page, '/dev/notes'); await page.locator('.cp-skeleton').first().waitFor();
  await page.getByRole('button', { name: es.COMMON.RETRY, exact: true }).waitFor();
}, { failNotes: true, delayNotes: 700 });
await test('N10 Catálogo vacío no muestra resultados ficticios', async page => {
  await open(page); await page.getByText(es.ENV_EMPTY.TITLE.replace('{{env}}', 'dev'), { exact: true }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Help Desk', exact: true }).count(), 0);
}, { empty: true });
await test('N11 Regresión: salir de dependencias abre directamente Contrato', async page => {
  await open(page, '/dev/services/helpdesk/endpoints/1/dependencies');
  await page.getByRole('button', { name: new RegExp(es.ENDPOINT.SECTION_CONTRACT) }).click();
  assert.match(page.url(), /endpoints\/1\?tab=contract/);
  await page.getByRole('button', { name: new RegExp(es.ENDPOINT.SECTION_CONTRACT) }).waitFor();
  assert.equal(await page.getByRole('button', { name: new RegExp(es.ENDPOINT.SECTION_CONTRACT) }).getAttribute('aria-current'), 'page');
});
await test('N12 Manuales conserva búsqueda y filtros al volver del detalle', async page => {
  await open(page, '/dev/guides');
  await page.getByLabel(es.GUIDES.SERVICE_FILTER, { exact: true }).selectOption('helpdesk');
  await page.getByLabel('Buscar Manuales', { exact: true }).fill('Atención');
  await page.getByRole('button', { name: es.GUIDES.SEARCH, exact: true }).click();
  await page.getByRole('link', { name: 'Manual de Atención', exact: true }).click(); await page.goBack();
  assert.equal(await page.getByLabel('Buscar Manuales', { exact: true }).inputValue(), 'Atención');
  assert.equal(await page.getByLabel(es.GUIDES.SERVICE_FILTER, { exact: true }).inputValue(), 'helpdesk');
  assert.equal(await page.getByLabel(es.GUIDES.STATUS_FILTER, { exact: true }).isDisabled(), true);
});
await test('N13 Reintentar métricas recupera datos tras error', async page => {
  await open(page, '/dev/services/helpdesk'); await page.getByRole('button', { name: 'Reintentar Métricas', exact: true }).waitFor();
  await page.route('**/endpoints/1/consumers/**', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'success', data: { consumers: [], declared_only: [] } }) }));
  await page.getByRole('button', { name: 'Reintentar Métricas', exact: true }).click();
  await page.getByRole('button', { name: 'Reintentar Métricas', exact: true }).waitFor({ state: 'hidden' });
  const row = page.getByRole('row').filter({ has: page.getByRole('link', { name: '/api/tickets/', exact: true }) });
  await row.getByRole('cell').nth(4).getByText('0', { exact: true }).waitFor();
}, { failConsumers: true });
await test('N14 Catálogo sin resumen permite consultar documentación completa', async page => {
  await open(page, '/dev/services/helpdesk');
  await page.getByRole('row').filter({ has: page.getByRole('link', { name: '/api/tickets/', exact: true }) }).getByText('Sin Resumen', { exact: true }).waitFor();
  await page.getByRole('link', { name: '/api/tickets/', exact: true }).click();
  await page.getByText('Consulta documentada de tickets', { exact: true }).waitFor();
});
await test('F01 Destino de ZIP sincronizado con selector global', async page => {
  await open(page, '/dev/_documentacion'); await page.getByLabel('Destino del Catálogo Técnico', { exact: true }).waitFor();
  await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByLabel('Destino del Catálogo Técnico', { exact: true }).inputValue(), 'prod');
});
await test('F02 Cambio de entorno con archivo pendiente: cancelar conserva y aceptar limpia', async page => {
  await open(page, '/dev/_documentacion'); await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('prueba') });
  page.once('dialog', dialog => dialog.dismiss()); await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByLabel('Destino del Catálogo Técnico', { exact: true }).inputValue(), 'dev');
  await page.getByRole('button', { name: 'Quitar Archivo', exact: true }).waitFor();
  page.once('dialog', dialog => dialog.accept()); await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByRole('button', { name: 'Quitar Archivo', exact: true }).count(), 0);
});
await test('F03 ZIP inválido visible y envío deshabilitado, sin escrituras', async (page, control) => {
  await open(page, '/dev/_documentacion'); await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).setInputFiles({ name: 'incorrecto.txt', mimeType: 'text/plain', buffer: Buffer.from('prueba') });
  await page.getByRole('alert').waitFor(); assert.equal(await page.getByRole('button', { name: es.DOCS.SEND, exact: true }).isDisabled(), true); assert.equal(control.writes.length, 0);
});
await test('F04 Cambiar sección documental conserva archivo pendiente', async page => {
  await open(page, '/dev/_documentacion'); await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('prueba') });
  await page.getByRole('link', { name: 'Historial de Cargas', exact: true }).click();
  await page.getByRole('link', { name: 'Entregar ZIP', exact: true }).click(); await page.getByRole('button', { name: 'Quitar Archivo', exact: true }).waitFor();
});
await test('F05 Modal protege borrador por Escape y devuelve foco', async page => {
  await open(page); const trigger = page.getByRole('button', { name: es.SERVICES.NEW, exact: true }); await trigger.click();
  const modal = page.getByRole('dialog'); await modal.locator('input').first().fill('prueba-ux');
  page.once('dialog', dialog => dialog.dismiss()); await page.keyboard.press('Escape'); assert.equal(await modal.count(), 1);
  page.once('dialog', dialog => dialog.accept()); await page.keyboard.press('Escape'); await modal.waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(element => document.activeElement === element), true);
});
await test('F06 Error de creación permanece en formulario sin perder valores', async (page, control) => {
  await open(page); await page.getByRole('button', { name: es.SERVICES.NEW, exact: true }).click();
  await page.getByRole('dialog').locator('input').first().fill('prueba-ux'); await page.getByRole('button', { name: es.ADMIN.CREATE, exact: true }).click();
  await page.getByRole('dialog').getByRole('alert').waitFor(); assert.equal(await page.getByRole('dialog').locator('input').first().inputValue(), 'prueba-ux'); assert.equal(control.writes.length, 1);
});
await test('F07 Administración protege datos pendientes al cambiar de pestaña', async page => {
  await open(page, '/dev/services/helpdesk?tab=admin');
  const name = page.getByLabel(es.ADMIN.FIELD_NAME, { exact: false }).first();
  await name.fill('Edición pendiente');
  page.once('dialog', dialog => dialog.dismiss()); await page.getByRole('button', { name: new RegExp(es.SERVICE.TAB_ENDPOINTS) }).click();
  assert.equal(await name.inputValue(), 'Edición pendiente'); assert.match(page.url(), /tab=admin/);
  page.once('dialog', dialog => dialog.accept()); await page.getByRole('button', { name: new RegExp(es.SERVICE.TAB_ENDPOINTS) }).click();
  await page.getByRole('link', { name: '/api/tickets/', exact: true }).waitFor();
});
await test('F08 Plantilla inválida explica error y protege borrador', async (page, control) => {
  await open(page, '/dev/services/helpdesk/templates/service/operativo');
  await page.getByRole('button', { name: es.TEMPLATES.ADD_VERSION, exact: true }).click();
  const modal = page.getByRole('dialog'); await modal.getByRole('textbox').fill('{');
  await modal.getByRole('button', { name: es.TEMPLATES.ADD_VERSION, exact: true }).click();
  await modal.getByRole('alert').waitFor(); assert.equal(control.writes.length, 0);
  page.once('dialog', dialog => dialog.dismiss()); await page.keyboard.press('Escape'); assert.equal(await modal.count(), 1);
  page.once('dialog', dialog => dialog.accept()); await page.keyboard.press('Escape'); await modal.waitFor({ state: 'hidden' });
});
await test('F09 ZIP: envío y seguimiento hasta completarse, con destino y modo originales', async page => {
  const writes = [];
  let polls = 0;
  const upload = { regd17_index: 90, service: 'helpdesk', regd17_environment: 'dev', regd17_mode: 'merge', regd17_source: 'http', regd17_by: 'Prueba', regd17_filename: 'documentacion.zip', regd17_size: 6, regd17_status: 'pending', regd17_report: {}, regd17_error: '', regd17_created_at: '2026-12-01T12:00:00Z', regd17_finished_at: null };
  await page.route('**/doc-uploads/**', async route => {
    const request = route.request();
    if (request.method() === 'POST') { writes.push(request.postData()); return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'success', data: upload }) }); }
    if (new URL(request.url()).pathname.endsWith('/90/')) return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ status: 'success', data: { ...upload, regd17_status: ++polls === 1 ? 'processing' : 'done' } }) });
    return route.fallback();
  });
  await open(page, '/dev/_documentacion');
  await page.getByLabel(es.DOCS.FIELD_SERVICE).selectOption('helpdesk');
  await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('prueba') });
  await page.getByRole('button', { name: es.DOCS.SEND, exact: true }).click();
  await page.getByRole('button', { name: es.DOCS.SEE_REPORT, exact: true }).waitFor();
  assert.equal(writes.length, 1); assert.ok(polls >= 2);
  assert.match(writes[0], /name="environment"\r\n\r\ndev/);
  assert.match(writes[0], /name="mode"\r\n\r\nmerge/);
});
await test('F10 Fallo al entregar ZIP conserva archivo para reintentar', async page => {
  await open(page, '/dev/_documentacion'); await page.getByLabel(es.DOCS.FIELD_SERVICE).selectOption('helpdesk');
  await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('prueba') });
  await page.getByRole('button', { name: es.DOCS.SEND, exact: true }).click();
  await page.getByRole('alert').waitFor(); await page.getByRole('button', { name: 'Quitar Archivo', exact: true }).waitFor();
  assert.equal(await page.getByRole('button', { name: es.DOCS.SEND, exact: true }).isEnabled(), true);
});
await test('A01 Búsqueda: Escape con texto y restauración del foco', async page => {
  await open(page); const trigger = page.getByRole('button', { name: es.SEARCH.TITLE, exact: true }); await trigger.click();
  await page.getByRole('dialog').getByRole('searchbox').fill('tickets'); await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(element => document.activeElement === element), true);
});
await test('A02 Menú móvil mantiene acceso a Notas y Módulos (pestaña dentro de Documentación Técnica)', async page => {
  await page.setViewportSize({ width: 390, height: 844 }); await open(page); await page.getByRole('button', { name: 'Abrir Menú' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Documentación Técnica', exact: true }).click();
  await page.getByRole('navigation', { name: 'Documentación Técnica' }).getByRole('link', { name: 'Notas Técnicas', exact: true }).click();
  await page.getByRole('link', { name: 'Módulo de Atención', exact: true }).waitFor(); assert.equal(await page.getByRole('dialog').count(), 0);
});
await test('A03 Inglés y tema oscuro conservan navegación', async page => {
  await open(page); await page.getByLabel('Idioma', { exact: true }).selectOption('en');
  await page.getByRole('link', { name: 'Technical Documentation', exact: true }).waitFor();
  const en = JSON.parse(await readFile('src/i18n/locales/en.json', 'utf8'));
  await page.getByRole('button', { name: en.COMMON.TOGGLE_THEME, exact: true }).click(); assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
});
await test('A05 Regresión: fuente de iconos no disponible no desborda la página', async page => {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, route => route.abort());
  await page.setViewportSize({ width: 390, height: 844 }); await open(page);
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(dimensions.scroll <= dimensions.width, JSON.stringify(dimensions));
});
await test('A06 Foco de teclado permanece dentro del modal', async page => {
  await open(page); await page.getByRole('button', { name: es.SEARCH.TITLE, exact: true }).click();
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press(index < 6 ? 'Tab' : 'Shift+Tab');
    assert.equal(await page.getByRole('dialog').evaluate(element => element.contains(document.activeElement)), true);
  }
});
await test('A07 Selector de ZIP cabe dentro de su tarjeta en móvil', async page => {
  await page.setViewportSize({ width: 390, height: 844 }); await open(page, '/dev/_documentacion');
  const dimensions = await page.getByLabel(es.DOCS.FIELD_ZIP, { exact: true }).evaluate(element => ({
    input: element.getBoundingClientRect().right,
    dropzone: element.closest('.hub-dropzone').getBoundingClientRect().right,
    card: element.closest('.cp-card').getBoundingClientRect().right,
  }));
  assert.ok(dimensions.input <= dimensions.dropzone && dimensions.dropzone < dimensions.card, JSON.stringify(dimensions));
});
await test('A08 Documentación Técnica conserva indicador activo al filtrar notas por servicio', async page => {
  await open(page, '/dev/technical?section=notes&type=modulo&service=helpdesk&q=atencion');
  assert.equal(await page.locator('.hub-sidebar').getByRole('link', { name: 'Documentación Técnica', exact: true }).getAttribute('aria-current'), 'location');
});
for (const width of [390, 768, 1440]) for (const [name, route] of [
  ['servicios', '/dev/services'], ['servicio', '/dev/services/helpdesk'], ['modulos', '/dev/technical?section=modules'], ['manuales', '/dev/guides'], ['plantillas', '/dev/templates?service=helpdesk'], ['gestion', '/dev/_documentacion'], ['endpoint', '/dev/services/helpdesk/endpoints/1'],
]) await test(`V ${name} ${width}px sin desbordamiento global`, async page => {
  await page.setViewportSize({ width, height: 1000 }); await open(page, route); await page.waitForTimeout(350);
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(dimensions.scroll <= dimensions.width + 1, JSON.stringify(dimensions));
  assert.equal(await page.getByRole('main').count(), 1);
  await page.screenshot({ path: `${output}/despues/${name}-${width}.png`, fullPage: true });
});
await test('A04 Sin excepciones JavaScript en recorridos', async () => { assert.deepEqual(errors, []); });
await browser.close();
const report = { generatedAt: new Date().toISOString(), scope: 'Frontend real, API interceptada con fixtures; ninguna escritura al backend real.', passed: results.filter(result => result.status === 'passed').length, failed: results.filter(result => result.status === 'failed').length, errors, results };
await writeFile(`${output}/resultados.json`, JSON.stringify(report, null, 2) + '\n');
process.stdout.write(`Resultado: ${report.passed} aprobadas; ${report.failed} fallidas\n`);
process.exitCode = report.failed ? 1 : 0;
