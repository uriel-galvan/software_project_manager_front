/** Diagnóstico del redirect de cierre; URL pública sin id_token_hint. */
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP('http://127.0.0.1:19222');
const page=await browser.contexts()[0].newPage();
const endpoint='https://keycloak.ascend.serviacero.com/realms/serviacero/protocol/openid-connect/logout';
const target=endpoint+'?'+new URLSearchParams({client_id:'ASCEND_ApiDocs',post_logout_redirect_uri:'http://10.44.1.196:5174/'});
await page.goto(target,{waitUntil:'domcontentloaded'});
const result=await page.evaluate(()=>({title:document.title,messages:[...document.querySelectorAll('.kc-feedback-text,#kc-error-message,.alert-error')].map(element=>element.textContent)}));
console.log(JSON.stringify(result));
await writeFile('docs/ux/fase-7/proveedor-logout.json',JSON.stringify(result,null,2));
await page.close();await browser.close();
