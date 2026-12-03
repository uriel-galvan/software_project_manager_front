/** Ejecutar al final: comprueba cierre de la sesión de validación, sin registrar tokens. */
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP(process.env.UX_CDP_URL||'http://127.0.0.1:19222');
const context=browser.contexts()[0],page=await context.newPage();
const origin=process.env.APP_URL||'http://10.44.1.196:5174';
const es=JSON.parse(await readFile('src/i18n/locales/es.json','utf8'));
const navigationOrigins=[],loginRequests=[];
let returnedToFrontend=false;
page.on('framenavigated',frame=>{
 if(frame===page.mainFrame()&&new URL(frame.url()).origin===origin&&navigationOrigins.some(value=>value!==origin))returnedToFrontend=true;
});
page.on('request',request=>{
 const url=new URL(request.url());
 if(request.isNavigationRequest())navigationOrigins.push(url.origin);
 if(url.pathname==='/services/apis/auth/keycloak/login/')loginRequests.push(url.pathname);
});
const results=[];
try{
 await page.goto(origin+'/#/dev/_documentacion',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:es.DOCS.LOGOUT,exact:true}).waitFor({timeout:30000});
 navigationOrigins.length=0;loginRequests.length=0;returnedToFrontend=false;
 const responsePromise=page.waitForResponse(response=>new URL(response.url()).pathname==='/services/apis/auth/logout/'&&response.request().method()==='POST');
 const providerNavigation=page.waitForRequest(request=>new URL(request.url()).pathname.endsWith('/protocol/openid-connect/logout'));
 await page.getByRole('button',{name:es.DOCS.LOGOUT,exact:true}).click();
 const response=await responsePromise;assert.equal(response.status(),200);
 // Observar la navegación real evita intentar leer un body eliminado por CDP tras redirigir.
 const target=new URL((await providerNavigation).url());
 assert.equal(target.protocol,'https:');
 results.push({name:'L01 Logout real devuelve cierre de sesión del proveedor',status:'passed'});
 const deadline=Date.now()+30000;
 while(Date.now()<deadline){
  if(returnedToFrontend)break;
  if(new URL(page.url()).origin===target.origin){
   const confirm=page.getByRole('button',{name:/^(sí|yes|cerrar sesión|log out|logout|salir)$/i});
   if(await confirm.count()===1&&await confirm.isVisible())await confirm.click();
  }
  await new Promise(resolve=>setTimeout(resolve,250));
 }
 assert.ok(navigationOrigins.includes(target.origin),'No se solicitó cierre de sesión a Keycloak');
 assert.ok(returnedToFrontend,'Keycloak no regresó al frontend; revisar post_logout_redirect_uri');
 await page.locator('#hub-main').waitFor();
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('hub.autoLoginOff')),'1');
 const me=await context.request.get(origin+'/services/apis/auth/me/');assert.equal((await me.json()).data.authenticated,false);
 await page.waitForTimeout(500);assert.equal(loginRequests.length,0);
 results.push({name:'L02 Regresa al frontend sin sesión y sin bucle de reingreso',status:'passed'});
}catch(error){
 const safeError=error.message.replace(/([?&](?:id_token_hint|code|state|nonce|session_state)=)[^&\s"\\]+/g,'$1[redactado]');
 const providerPage=await page.evaluate(()=>({title:document.title,headings:[...document.querySelectorAll('h1,h2')].map(element=>element.textContent),messages:[...document.querySelectorAll('.kc-feedback-text,#kc-error-message,.alert-error')].map(element=>element.textContent),buttons:[...document.querySelectorAll('button,input[type=submit]')].map(element=>element.textContent||element.value)})).catch(()=>null);
 results.push({name:'Cierre de sesión real',status:'failed',error:safeError,providerPage});
}
const report={generatedAt:new Date().toISOString(),scope:'Cierre real de la sesión creada para validar; no incluye cookies, credenciales ni URL con id_token_hint.',passed:results.filter(result=>result.status==='passed').length,failed:results.filter(result=>result.status==='failed').length,results};
await writeFile('docs/ux/fase-7/logout-real.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
await page.close();await browser.close();process.exitCode=report.failed?1:0;
