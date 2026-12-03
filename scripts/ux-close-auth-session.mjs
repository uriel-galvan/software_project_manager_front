/** Cierra exclusivamente el navegador aislado creado para esta validación. */
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP('http://127.0.0.1:19222');
const session=await browser.newBrowserCDPSession();
await session.send('Browser.close').catch(error=>{
 if(!/closed|disconnect/i.test(error.message))throw error;
});
console.log('Ventana aislada de validación cerrada.');
