/** Inspección de sólo lectura de la consola; no cambia clientes ni permisos. */
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP('http://127.0.0.1:19222');
const page=await browser.contexts()[0].newPage();
await page.goto('https://keycloak.ascend.serviacero.com/admin/serviacero/console/#/serviacero/clients',{waitUntil:'domcontentloaded'});
await page.waitForTimeout(2500);
console.log(JSON.stringify(await page.evaluate(()=>({title:document.title,headings:[...document.querySelectorAll('h1,h2')].map(element=>element.textContent),clientLink:[...document.querySelectorAll('a')].filter(element=>element.textContent.trim()==='ASCEND_ApiDocs').map(element=>element.getAttribute('href')),hasPasswordField:!!document.querySelector('input[type=password]')}))));
await page.close();await browser.close();
