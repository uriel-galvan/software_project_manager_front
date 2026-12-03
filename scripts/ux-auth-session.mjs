/** Ventana de validación: la persona inicia sesión directamente en Keycloak. No guarda credenciales. */
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE || path.join(tmpdir(), 'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const context = await chromium.launchPersistentContext(path.join(tmpdir(), 'api-hub-ux-auth-20261203'), {
  channel: 'msedge', headless: false, args: ['--remote-debugging-port=19222'], viewport: null,
});
const page = context.pages()[0] || await context.newPage();
await page.goto(process.env.APP_URL || 'http://10.44.1.196:5174/#/dev/services', { waitUntil: 'domcontentloaded' }).catch(() => undefined);
await page.waitForTimeout(3000);
console.log(JSON.stringify({ title: await page.title(), origin: new URL(page.url()).origin, debugPort: 19222 }));
await new Promise(resolve => context.on('close', resolve));
