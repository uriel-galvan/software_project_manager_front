import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {mkdir,writeFile} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.launch({channel:'msedge',headless:true});
await mkdir('docs/ux/implementacion/entorno-real',{recursive:true});
const page=await browser.newPage({viewport:{width:1440,height:1000}});
await page.addInitScript(()=>sessionStorage.setItem('hub.autoLoginOff','1'));
const responses=[]; page.on('response',response=>{if(response.url().includes('/services/apis/'))responses.push({path:new URL(response.url()).pathname,status:response.status()});});
const results=[];
for(const [name,route] of [['servicios','/dev/services'],['notas','/dev/notes']]){
 await page.goto('http://localhost:5174/#'+route);await page.locator('#hub-main').waitFor();await page.waitForTimeout(1200);
 await page.screenshot({path:`docs/ux/implementacion/entorno-real/${name}.png`,fullPage:true});
 results.push({name,url:page.url(),main:await page.getByRole('main').count(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth)});
}
await browser.close();await writeFile('docs/ux/implementacion/entorno-real/resultados.json',JSON.stringify({scope:'Consulta sin sesión. Sólo GET. Se suprime redirección automática con la preferencia existente de cierre de sesión; no se concede acceso.',responses,results},null,2));
console.log(JSON.stringify(results));
