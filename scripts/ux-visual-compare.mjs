/** Capturas comparables: mismo navegador, viewport y fixtures, código HEAD frente a implementación. */
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { installUxFixtures } from './ux-fixtures.mjs';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE || path.join(tmpdir(), 'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const captures = [];
for (const stage of ['antes-head', 'despues']) {
  const output = `docs/ux/implementacion/${stage}`;
  await mkdir(output, { recursive: true });
  for (const width of [390, 768, 1440]) for (const [name, route] of [
    ['servicios', '/dev/services'], ['servicio', '/dev/services/helpdesk'], ['modulos', stage === 'antes-head' ? '/dev/notes' : '/dev/technical?section=modules'],
    ['manuales', '/dev/guides'], ['plantillas', stage === 'antes-head' ? '/dev/services/helpdesk/templates' : '/dev/templates?service=helpdesk'],
    ['gestion', '/dev/_documentacion'], ['endpoint', '/dev/services/helpdesk/endpoints/1'],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, locale: 'es-MX' });
    await installUxFixtures(page);
    const origin = stage === 'antes-head' ? (process.env.BASELINE_URL || 'http://127.0.0.1:5175') : (process.env.APP_URL || 'http://localhost:5174');
    await page.goto(`${origin}/#${route}`);
    await page.waitForFunction(() => (document.querySelector('#root')?.textContent?.length ?? 0) > 100);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const file = `${output}/${name}-${width}.png`;
    await page.screenshot({ path: file, fullPage: true });
    captures.push({ stage, width, route, file });
    process.stdout.write(`${stage} ${name} ${width}\n`);
    await page.close();
  }
}
await browser.close();
await writeFile('docs/ux/implementacion/capturas.json', JSON.stringify({ scope: 'HEAD 12870982e4a9831660270244ec3de06b1385502d; no incluye cambios locales previos del usuario. Fixtures idénticas, no datos reales.', captures }, null, 2));
