/** Pruebas aisladas del prototipo. Requiere Vite y Playwright externo. */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const playwrightPath = process.env.PLAYWRIGHT_MODULE || path.join(tmpdir(), 'api-hub-ux-test-tools/node_modules/playwright/index.mjs');
const { chromium } = await import(pathToFileURL(playwrightPath).href);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const output = path.join(directory, 'evidencia');
await mkdir(output, { recursive: true });
const base = process.env.PROTOTYPE_URL || 'http://localhost:5174/docs/ux/fase-1/prototipo.html';
const results = [];
const runtimeErrors = [];
const apiRequests = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
context.on('page', current => {
  current.on('pageerror', error => runtimeErrors.push(error.message));
  current.on('request', request => { if (request.url().includes('/services/apis/') || !['GET'].includes(request.method())) apiRequests.push(request.url()); });
});
const page = await context.newPage();
page.setDefaultTimeout(5000);
/** @param {string} view @param {string} extra @returns {Promise<void>} */
async function open(view = 'services', extra = '') {
  await page.goto('about:blank');
  await page.goto(`${base}#view=${view}&env=dev${extra}`);
  await page.locator('main h1').waitFor();
}
/** @param {string} name @param {() => Promise<void>} run @returns {Promise<void>} */
async function test(name, run) {
  try { await run(); results.push({ name, status: 'passed' }); process.stdout.write(`PASS ${name}\n`); }
  catch (error) { results.push({ name, status: 'failed', error: error.message }); process.stdout.write(`FAIL ${name}: ${error.message}\n`); }
}
/** @param {import('playwright').Locator} locator @returns {Promise<void>} */
async function visible(locator) { await locator.waitFor({ state: 'visible' }); }
/** @returns {Promise<void>} */
async function noOverflow() {
  const bounds = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(bounds.scroll <= bounds.width + 1, JSON.stringify(bounds));
  const clipped = await page.locator('main button,main input,main select,main a').evaluateAll(elements => elements.filter(element => {
    const box = element.getBoundingClientRect(); return box.width && box.height && (box.left < -1 || box.right > document.documentElement.clientWidth + 1);
  }).map(element => element.textContent || element.id));
  assert.deepEqual(clipped, []);
}
await test('F1-01 Encontrar API y consultar consumidores', async () => {
  await open(); await page.getByLabel('Buscar Servicio', { exact: true }).fill('Help');
  assert.equal(await page.locator('tbody tr').count(), 1);
  await page.getByRole('link', { name: 'Help Desk', exact: true }).click();
  await page.getByRole('link', { name: 'Explorar Endpoints', exact: true }).click();
  await page.getByRole('link', { name: '/api/tickets/', exact: true }).click();
  await visible(page.getByText('Documentación Disponible', { exact: true }));
  await page.getByRole('link', { name: 'Revisar Consumidores', exact: true }).click();
  await visible(page.getByText('Cobertura Parcial', { exact: true }));
  await visible(page.getByText('Tráfico no disponible · requiere revisar la instrumentación.', { exact: true }));
});
await test('F1-02 Regresión: Atrás conserva búsqueda, equipo y orden', async () => {
  await open(); await page.getByLabel('Buscar Servicio', { exact: true }).fill('Help');
  await page.getByLabel('Equipo', { exact: true }).selectOption('support');
  await page.getByRole('button', { name: 'Endpoints', exact: true }).click();
  const filteredUrl = page.url();
  await page.getByRole('link', { name: 'Help Desk', exact: true }).click(); await page.goBack();
  assert.equal(page.url(), filteredUrl);
  assert.equal(await page.getByLabel('Buscar Servicio', { exact: true }).inputValue(), 'Help');
  assert.equal(await page.getByLabel('Equipo', { exact: true }).inputValue(), 'support');
  assert.equal(await page.locator('[aria-sort="descending"]').count(), 1);
});
await test('F1-03 Enlace compartido restaura filtro y contrato', async () => {
  await open('services', '&q=Registry&team=platform&sort=endpoints'); assert.equal(await page.locator('tbody tr').count(), 1);
  await open('endpoint', '&tab=contract'); await visible(page.getByRole('heading', { name: 'Contrato de Respuesta' }));
});
await test('F1-04 Regresión: Escape cierra búsqueda con texto y devuelve foco', async () => {
  await open(); const trigger = page.getByRole('button', { name: 'Buscar Endpoints y Manuales' });
  await trigger.click(); await page.getByLabel('Qué Necesitas Encontrar').fill('tickets');
  await visible(page.getByRole('dialog').getByRole('link', { name: 'Endpoints', exact: true }));
  await page.keyboard.press('Escape'); await page.getByRole('dialog').waitFor({ state: 'hidden' });
  assert.equal(await trigger.evaluate(element => document.activeElement === element), true);
  await trigger.click(); await page.getByRole('dialog').getByRole('link', { name: 'Endpoints', exact: true }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' }); await visible(page.getByRole('heading', { name: 'GET /api/tickets/' }));
});
await test('F1-05 Regresión: técnica separa módulos, notas y endpoints de manuales', async () => {
  await open('technical', '&tab=modules');
  await page.getByRole('link', { name: 'Módulo de Atención', exact: true }).click();
  await page.getByRole('link', { name: 'Leer Nota Técnica' }).click();
  await visible(page.getByRole('heading', { name: 'Nota Técnica de Atención' }));
  await page.getByRole('link', { name: 'Endpoints del Módulo' }).click();
  await visible(page.getByRole('heading', { name: 'GET /api/tickets/' }));
  assert.equal(await page.locator('main').getByRole('link', { name: 'Plantillas', exact: true }).count(), 0);
});
await test('F1-06 Manuales y plantillas tienen recorrido independiente', async () => {
  await open('manuals'); await page.getByLabel('Buscar en Esta Sección').fill('inexistente');
  await visible(page.getByText('No hay coincidencias. Prueba con tickets.'));
  await page.getByLabel('Buscar en Esta Sección').fill('tickets');
  await page.locator('main').getByRole('link', { name: 'Manual de Atención de Tickets', exact: true }).click();
  await visible(page.getByRole('heading', { name: 'Atender una Solicitud' }));
  assert.equal(await page.getByText('Publicación, confirmación', { exact: false }).isVisible(), false);
  await open('templates'); await page.getByLabel('Ámbito', { exact: true }).selectOption('hub');
  await page.getByRole('link', { name: 'Plantilla de Manual Operativo', exact: true }).click();
  await page.getByRole('button', { name: 'Administrar Plantilla' }).click();
  await page.getByLabel('Nombre de la Plantilla').fill('Manual de prueba');
  await page.getByRole('button', { name: 'Simular Guardado' }).click();
  await visible(page.getByText('Simulación: cambios guardados.', { exact: false }));
});
await test('F1-07 Regresión: destino ZIP sigue entorno global', async () => {
  await open('manage'); await page.getByLabel('Servicio', { exact: true }).selectOption('helpdesk');
  await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByLabel('Entorno del Catálogo Técnico').inputValue(), 'prod');
  await visible(page.getByText('Afecta al OpenAPI del ZIP.', { exact: false }));
});
await test('F1-08 ZIP inválido muestra error y permite corregir', async () => {
  await open('manage'); await page.getByLabel('Servicio', { exact: true }).selectOption('helpdesk');
  await page.getByLabel('Archivo ZIP', { exact: true }).setInputFiles({ name: 'incorrecto.txt', mimeType: 'text/plain', buffer: Buffer.from('ejemplo') });
  await page.getByRole('button', { name: 'Simular Entrega' }).click(); await visible(page.getByRole('alert'));
  await page.getByLabel('Archivo ZIP', { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('simulación') });
  await page.getByRole('button', { name: 'Simular Entrega' }).click(); await visible(page.getByText('Simulación completada.', { exact: false }));
  assert.equal(await page.getByRole('alert').count(), 0);
});
await test('F1-09 Acceso simulado usa permisos existentes; consulta no administra', async () => {
  await open('service'); await page.getByLabel('Acceso Simulado').selectOption('read');
  assert.equal(await page.getByRole('link', { name: 'Administrar Servicio' }).count(), 0);
  await page.locator('.sidebar').getByRole('link', { name: 'Gestión Documental', exact: true }).click();
  assert.equal(await page.getByRole('button', { name: 'Simular Entrega' }).isDisabled(), true);
  await open('template'); await page.getByLabel('Acceso Simulado').selectOption('read');
  assert.equal(await page.getByRole('button', { name: 'Administrar Plantilla' }).count(), 0);
});
await test('F1-10 Administrar servicio con resultado simulado', async () => {
  await open('service'); await page.getByRole('link', { name: 'Administrar Servicio' }).click();
  await page.getByLabel('Nombre', { exact: true }).fill('Mesa de ayuda'); await page.getByRole('button', { name: 'Simular Guardado' }).click();
  await visible(page.getByText('Simulación: cambios guardados.', { exact: false }));
});
await test('F1-11 Estados carga, vacío, error y permiso', async () => {
  for (const view of ['services', 'endpoint', 'technical', 'manuals', 'manage']) {
    await open(view);
    for (const mode of ['loading', 'empty', 'error', 'forbidden']) {
      await page.getByLabel('Vista', { exact: true }).selectOption(mode);
      if (mode === 'loading') await visible(page.locator('[aria-busy="true"]'));
      else { await page.getByRole('button', { name: mode === 'error' ? 'Reintentar' : 'Volver a Servicios' }).click(); assert.equal(await page.getByLabel('Vista', { exact: true }).inputValue(), 'ready'); }
    }
  }
});
await test('F1-12 Regresión: identidad de cada servicio al seleccionarlo', async () => {
  for (const name of ['Help Desk', 'Registry Hub', 'Apps']) {
    await open(); await page.getByRole('link', { name, exact: true }).click(); assert.equal(await page.locator('main h1').innerText(), name);
  }
});
await test('F1-13 Etiquetas, landmarks y salto al contenido', async () => {
  for (const view of ['services', 'endpoint', 'technical', 'manuals', 'templates', 'manage', 'admin']) {
    await open(view); assert.equal(await page.getByRole('main').count(), 1);
    const unnamed = await page.locator('input,select,textarea').evaluateAll(elements => elements.filter(element => !element.labels?.length && !element.getAttribute('aria-label')).length);
    assert.equal(unnamed, 0); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.equal(await page.locator('main').evaluate(element => document.activeElement === element), true);
  }
});
await test('F1-14 Regresión: idioma inglés en navegación y formularios', async () => {
  await open('manage'); await page.getByLabel('Idioma').selectOption('en');
  await visible(page.getByRole('heading', { name: 'Documentation Management' }));
  await visible(page.getByLabel('Technical Catalog Environment'));
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal((await page.locator('body').innerText()).includes('UI.'), false);
});
await test('F1-15 Estándares: claves ES/EN equivalentes y sin hex en componentes', async () => {
  const es = JSON.parse(await readFile(path.join(directory, 'locales/es.json'), 'utf8'));
  const en = JSON.parse(await readFile(path.join(directory, 'locales/en.json'), 'utf8'));
  assert.deepEqual(Object.keys(es.UI).sort(), Object.keys(en.UI).sort());
  const css = await readFile(path.join(directory, 'prototype.css'), 'utf8'); assert.equal(/#[0-9a-f]{3,8}\b/i.test(css), false);
});
for (const width of [390, 768, 1440]) for (const view of ['services', 'service', 'endpoint', 'technical', 'manuals', 'templates', 'manage']) {
  await test(`F1-layout ${view} ${width}px`, async () => {
    await page.setViewportSize({ width, height: 1000 }); await open(view); await noOverflow();
    await page.screenshot({ path: path.join(output, `${view}-${width}.png`), fullPage: true });
  });
}
await test('F1-16 Menú móvil accesible y navegación a módulos', async () => {
  await page.setViewportSize({ width: 390, height: 844 }); await open();
  await page.getByRole('button', { name: 'Menú', exact: true }).click();
  await page.getByRole('dialog', { name: 'Menú', exact: true }).getByRole('link', { name: 'Módulos', exact: true }).click();
  await visible(page.getByRole('heading', { name: 'Documentación Técnica', exact: true }));
  await visible(page.locator('main').getByRole('link', { name: 'Módulo de Atención' }));
  assert.equal(await page.getByRole('dialog').count(), 0);
});
await test('F1-17 Texto al 200% sin desbordamiento global', async () => {
  await page.setViewportSize({ width: 768, height: 1000 });
  for (const view of ['services', 'endpoint', 'manage', 'manuals']) { await open(view); await page.evaluate(() => { document.body.style.zoom = '2'; }); await noOverflow(); }
});
await test('F1-18 Modo oscuro y texto legible con tokens existentes', async () => {
  await page.setViewportSize({ width: 1440, height: 1000 }); await open('technical', '&tab=modules');
  await page.getByRole('button', { name: 'Tema Oscuro', exact: true }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark'); await noOverflow();
  await page.screenshot({ path: path.join(output, 'technical-dark-1440.png'), fullPage: true });
});
await test('F1-20 Regresión visual: texto de controles del header tiene contraste', async () => {
  await open();
  for (const dark of [false, true]) {
    if (dark) await page.getByRole('button', { name: 'Tema Oscuro', exact: true }).click();
    const failures = await page.locator('header button,header select').evaluateAll(elements => {
      const luminance = color => { const channels = color.match(/\d+/g).slice(0, 3).map(Number).map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4); return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722; };
      return elements.filter(element => element.getBoundingClientRect().width > 0).map(element => {
        const css = getComputedStyle(element); const foreground = luminance(css.color); const background = luminance(css.backgroundColor);
        return { text: element.textContent, ratio: (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05) };
      }).filter(result => result.ratio < 4.5);
    });
    assert.deepEqual(failures, []);
  }
});
await test('F1-21 Regresión: manuales y plantillas anuncian pestaña activa', async () => {
  for (const [view, label] of [['manuals', 'Manuales'], ['templates', 'Plantillas']]) {
    await open(view); assert.equal(await page.locator('main .section-nav [aria-current="page"]').innerText(), label);
  }
});
await test('F1-22 Cambio de entorno respeta entrega pendiente y permite descartar', async () => {
  await open('manage');
  await page.getByLabel('Archivo ZIP', { exact: true }).setInputFiles({ name: 'documentacion.zip', mimeType: 'application/zip', buffer: Buffer.from('simulación') });
  page.once('dialog', dialog => dialog.dismiss());
  await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByLabel('Entorno del Catálogo Técnico').inputValue(), 'dev');
  await visible(page.getByRole('button', { name: 'Quitar Archivo', exact: true }));
  page.once('dialog', dialog => dialog.accept());
  await page.getByLabel('Entorno', { exact: true }).selectOption('prod');
  assert.equal(await page.getByLabel('Entorno del Catálogo Técnico').inputValue(), 'prod');
  assert.equal(await page.getByRole('button', { name: 'Quitar Archivo', exact: true }).count(), 0);
});
await test('F1-19 Sin errores JavaScript ni escrituras o llamadas API', async () => { assert.deepEqual(runtimeErrors, []); assert.deepEqual(apiRequests, []); });
await browser.close();
const report = { generatedAt: new Date().toISOString(), scope: 'Prototipo ASCEND de fase 1; no valida APIs, autenticación ni el frontend de producción.', passed: results.filter(result => result.status === 'passed').length, failed: results.filter(result => result.status === 'failed').length, results };
await writeFile(path.join(directory, 'resultados.json'), JSON.stringify(report, null, 2) + '\n');
process.stdout.write(`Resultado: ${report.passed} aprobadas, ${report.failed} fallidas\n`);
process.exitCode = report.failed ? 1 : 0;
