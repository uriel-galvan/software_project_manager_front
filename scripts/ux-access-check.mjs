/** Matriz de UI de accesos. API interceptada; ninguna escritura real. */
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {installUxFixtures} from './ux-fixtures.mjs';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.launch({channel:'msedge',headless:true});
const es=JSON.parse(await readFile('src/i18n/locales/es.json','utf8'));
const base=process.env.APP_URL||'http://127.0.0.1:5174';
const output='docs/ux/fase-7';await mkdir(output,{recursive:true});
const results=[],errors=[];
const person=(id,status,extra={})=>({kcu_index:id,email:`persona-${id}@example.invalid`,name:`Persona ${id}`,status,is_admin:false,is_env_admin:false,has_token:false,kcu_token_created_at:null,kcu_decided_by:'',kcu_decided_at:null,kcu_last_login_at:null,kcu_created_at:'2026-12-03T12:00:00Z',levels:{},...extra});
async function test(name,run,{status='approved',level='read',admin=false}={}){
 const context=await browser.newContext({viewport:{width:1440,height:1000},locale:'es-MX'});
 const page=await context.newPage();page.setDefaultTimeout(7000);
 page.on('pageerror',error=>errors.push({test:name,message:error.message}));
 await installUxFixtures(page,{readOnly:!admin});
 const codes={read:['SERVICE.READ'],write:['SERVICE.READ','SERVICE.DOCUMENT'],manage:['SERVICE.READ','SERVICE.DOCUMENT','SERVICE.MANAGE']};
 const me={authenticated:true,login:'persona-1@example.invalid',email:'persona-1@example.invalid',status,has_token:false,permissions:admin?['HUB.ADMIN']:[],services:status==='approved'?{helpdesk:codes[level]}:{}};
 await page.route('**/auth/me/',route=>route.fulfill({contentType:'application/json',body:JSON.stringify({status:'success',data:me})}));
 const people=[person(1,'approved',{is_admin:true,is_env_admin:true}),person(2,'pending'),person(3,'approved',{levels:{helpdesk:'read'}}),person(4,'revoked')];
 const writes=[];
 await page.route('**/access/users/**',async route=>{
  const request=route.request();const url=new URL(request.url());
  if(request.method()!=='GET'){
   writes.push({method:request.method(),path:url.pathname,body:request.postDataJSON()});
   if(url.pathname.endsWith('/approve/')){
    const id=Number(url.pathname.split('/').at(-3));const saved=people.find(p=>p.kcu_index===id);saved.status='approved';
    return route.fulfill({contentType:'application/json',body:JSON.stringify({status:'success',data:saved})});
   }
   return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({status:'error',error:'Rechazo controlado de permisos'})});
  }
  return route.fulfill({contentType:'application/json',body:JSON.stringify({status:'success',data:people})});
 });
 const open=async(route='/dev/services')=>{await page.goto(`${base}/#${route}`,{waitUntil:'domcontentloaded'});await page.locator('#hub-main').waitFor();};
 try{await run({page,open,me,writes});results.push({name,status:'passed'});console.log('PASS '+name);}
 catch(error){results.push({name,status:'failed',error:error.message});console.log('FAIL '+name+': '+error.message);await page.screenshot({path:`${output}/fallo-accesos-${results.length}.png`,fullPage:true});}
 await context.close();
}
for(const status of ['pending','revoked'])await test(`P ${status}: rutas protegidas muestran estado`,async({page,open})=>{
 for(const route of ['/dev/services','/dev/technical','/dev/guides','/dev/_documentacion','/dev/_accesos']){
  await open(route);await page.getByRole('heading',{name:status==='pending'?es.ACCESS.PENDING_TITLE:es.ACCESS.REVOKED_TITLE,exact:true}).waitFor();
  await page.getByRole('button',{name:es.DOCS.LOGOUT,exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:es.SERVICES.NEW,exact:true}).count(),0);
 }
},{status});
await test('P Lectura: catálogo sin administración ni destino de escritura',async({page,open})=>{
 await open();await page.getByRole('link',{name:'Help Desk',exact:true}).waitFor();
 assert.equal(await page.locator('.hub-sidebar').getByRole('link',{name:es.ACCESS.TITLE,exact:true}).count(),0);
 await open('/dev/services/helpdesk');assert.equal(await page.getByRole('button',{name:es.SERVICE.TAB_ADMIN,exact:true}).count(),0);
 await open('/dev/_documentacion');await page.getByRole('button',{name:es.DOCS.SEND,exact:true}).waitFor();
 assert.equal(await page.locator('.hub-doc-panel:not([hidden]) select option[value="helpdesk"]').count(),0);
});
for(const level of ['write','manage'])await test(`P ${level}: alcance de documentación y administración`,async({page,open})=>{
 await open('/dev/_documentacion');await page.getByLabel(es.DOCS.FIELD_SERVICE).selectOption('helpdesk');
 await open('/dev/services/helpdesk');await page.getByRole('heading',{name:'Help Desk',exact:true}).waitFor();
 assert.equal(await page.getByRole('button',{name:es.SERVICE.TAB_ADMIN,exact:true}).count(),level==='manage'?1:0);
 assert.equal(await page.locator('.hub-sidebar').getByRole('link',{name:es.ACCESS.TITLE,exact:true}).count(),0);
},{level});
await test('P Administración: aprobar actualiza lista y estado',async({page,open,writes})=>{
 await open('/dev/_accesos');await page.getByRole('button',{name:es.ACCESS.APPROVE,exact:true}).click();
 await page.getByRole('button',{name:es.ACCESS.APPROVE,exact:true}).waitFor({state:'hidden'});
 assert.equal(writes.length,1);assert.match(writes[0].path,/\/2\/approve\/$/);
 await page.getByRole('button',{name:es.ACCESS.FILTER_ALL,exact:true}).click();
 await page.locator('.cp-trow').filter({hasText:'persona-2@example.invalid'}).getByText(es.ACCESS.STATUS.approved,{exact:true}).waitFor();
},{admin:true});
await test('P Administración: autorrevocación y rol del entorno protegidos',async({page,open})=>{
 await open('/dev/_accesos');await page.getByRole('button',{name:es.ACCESS.FILTER_ALL,exact:true}).click();
 const row=page.locator('.cp-trow').filter({hasText:'persona-1@example.invalid'});
 assert.equal(await row.getByRole('button',{name:es.DOCS.REVOKE,exact:true}).count(),0);
 await row.getByRole('button',{name:es.DOCS.EDIT,exact:true}).click();assert.equal(await page.getByRole('dialog').getByRole('checkbox').isDisabled(),true);
},{admin:true});
await test('P Administración: cancelar revocación no envía petición',async({page,open,writes})=>{
 await open('/dev/_accesos');await page.getByRole('button',{name:es.ACCESS.FILTER_ALL,exact:true}).click();
 await page.locator('.cp-trow').filter({hasText:'persona-3@example.invalid'}).getByRole('button',{name:es.DOCS.REVOKE,exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:es.DOCS.CANCEL,exact:true}).click();assert.equal(writes.length,0);
},{admin:true});
await test('P Administración: payload de niveles, error y borrador protegido',async({page,open,writes})=>{
 await open('/dev/_accesos');await page.getByRole('button',{name:es.ACCESS.FILTER_ALL,exact:true}).click();
 await page.locator('.cp-trow').filter({hasText:'persona-3@example.invalid'}).getByRole('button',{name:es.DOCS.EDIT,exact:true}).click();
 const modal=page.getByRole('dialog');await modal.getByLabel('Nivel en Help Desk',{exact:true}).selectOption('manage');
 await modal.getByRole('button',{name:es.DOCS.SAVE,exact:true}).click();await modal.getByRole('alert').waitFor();
 assert.deepEqual(writes[0].body,{is_admin:false,levels:{helpdesk:'manage'}});
 assert.equal(await modal.getByLabel('Nivel en Help Desk',{exact:true}).inputValue(),'manage');
 page.once('dialog',dialog=>dialog.dismiss());await page.keyboard.press('Escape');assert.equal(await modal.count(),1);
 page.once('dialog',dialog=>dialog.accept());await page.keyboard.press('Escape');await modal.waitFor({state:'hidden'});
},{admin:true});
await test('P Token personal: petición y aviso de una sola visualización',async({page,open})=>{
 let calls=0;await page.route('**/auth/me/token/',route=>{calls++;return route.fulfill({contentType:'application/json',body:JSON.stringify({status:'success',data:{token:'fixture-no-real-token'}})});});
 await open('/dev/_documentacion?tab=mcp');await page.getByRole('button',{name:es.ACCESS.TOKEN_GENERATE,exact:true}).click();
 await page.getByText(es.ACCESS.TOKEN_ONCE,{exact:true}).waitFor();assert.equal(calls,1);
 await page.getByRole('button',{name:es.ACCESS.TOKEN_REGENERATE,exact:true}).waitFor();
});
await test('P Logout: usa logout_url y suprime reingreso automático',async({page,open})=>{
 let calls=0;await page.route('**/auth/logout/',route=>{calls++;return route.fulfill({contentType:'application/json',body:JSON.stringify({status:'success',data:{logout_url:base+'/fixture-signed-out'}})});});
 await page.route('**/fixture-signed-out',route=>route.fulfill({contentType:'text/html',body:'<h1>Sesión cerrada de prueba</h1>'}));
 await open('/dev/_documentacion');await page.getByRole('button',{name:es.DOCS.LOGOUT,exact:true}).click();await page.waitForURL('**/fixture-signed-out');
 assert.equal(calls,1);assert.equal(await page.evaluate(()=>sessionStorage.getItem('hub.autoLoginOff')),'1');
});
await test('P Accesos: móvil sin desbordamiento global',async({page,open})=>{
 await page.setViewportSize({width:390,height:844});await open('/dev/_accesos');
 await page.getByRole('button',{name:es.ACCESS.FILTER_ALL,exact:true}).click();
 const size=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(size.s<=size.w+1,JSON.stringify(size));
},{admin:true});
await test('P Regresión: cuenta larga cabe en Gestión Documental a 375 px',async({page,open,me})=>{
 me.login='validacion.documentacion.empresa@example.invalid';
 await page.setViewportSize({width:375,height:844});await open('/dev/_documentacion');
 await page.getByRole('button',{name:es.DOCS.LOGOUT,exact:true}).waitFor();
 const size=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(size.s<=size.w+1,JSON.stringify(size));
},{admin:true});
await test('P Sin excepciones JavaScript',async()=>assert.deepEqual(errors,[]));
await browser.close();
const report={generatedAt:new Date().toISOString(),scope:'Frontend con API interceptada: perfiles y acciones de acceso; no modifica personas ni tokens reales.',passed:results.filter(r=>r.status==='passed').length,failed:results.filter(r=>r.status==='failed').length,results,errors};
await writeFile(`${output}/matriz-accesos.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({passed:report.passed,failed:report.failed}));process.exitCode=report.failed?1:0;
