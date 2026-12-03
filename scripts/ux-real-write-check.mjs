/** Pruebas reales autorizadas en helpdesk, con recursos propios y limpieza obligatoria. */
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP(process.env.UX_CDP_URL||'http://127.0.0.1:19222');
const context=browser.contexts()[0],page=await context.newPage();page.setDefaultTimeout(15000);
const origin=process.env.APP_URL||'http://10.44.1.196:5174';
const prefix=process.env.UX_TEST_PREFIX||`uxv-1203-${randomBytes(3).toString('hex')}`;
assert.match(prefix,/^uxv-1203-[a-f0-9]{6}$/);
const python=await readFile('scripts/ux-real-fixtures.py','utf8');
const es=JSON.parse(await readFile('src/i18n/locales/es.json','utf8'));
const output='docs/ux/fase-7';await mkdir(output,{recursive:true});
const results=[],tokenIds=new Set();let baseline,cleanup,guideId,uploadId;
function fixture(action){
 const result=spawnSync('docker',['exec','-i','-e',`UX_TEST_PREFIX=${prefix}`,'-e',`UX_TEST_ACTION=${action}`,'software_manager-web-1','python','manage.py','shell','-c',"exec(__import__('sys').stdin.read())"],{input:python,encoding:'utf8',timeout:60000,maxBuffer:4*1024*1024});
 if(result.status!==0)throw new Error(`Preparación/limpieza ${action}: ${(result.stderr||result.error?.message||'').slice(-1400)}`);
 const line=result.stdout.split(/\r?\n/).filter(line=>line.startsWith('{')).at(-1);assert.ok(line,`Sin resultado de ${action}`);return JSON.parse(line);
}
async function get(resource){const r=await context.request.get(origin+'/services/apis'+resource);assert.equal(r.status(),200,resource);return(await r.json()).data;}
async function post(resource,data){
 assert.ok(resource==='/tokens/'||[...tokenIds].some(id=>resource===`/tokens/${id}/rotate/`||resource===`/tokens/${id}/revoke/`));
 // Reutilizar el cliente real del frontend: incluye la cookie CSRF propia del hub.
 return page.evaluate(async({resource,data})=>{
  const {apiSend}=await import('/src/api/client.ts');
  return apiSend('POST',resource,data);
 },{resource,data});
}
async function step(name,run){try{await run();results.push({name,status:'passed'});console.log('PASS '+name);}catch(error){results.push({name,status:'failed',error:error.message});throw error;}}
const go=async route=>{await page.goto(`${origin}/#${route}`,{waitUntil:'domcontentloaded'});await page.locator('#hub-main').waitFor();};
async function openActions(){
 const summary=page.getByText('Administrar Manual',{exact:true});
 if(!await summary.evaluate(element=>element.parentElement.open))await summary.click();
}
const definition={secciones:[{id:'objetivo',titulo:'Objetivo',bloques_permitidos:['texto'],obligatoria:true}]};
try{
 const me=await get('/auth/me/');assert.equal(me.authenticated,true);assert.ok(me.permissions.includes('HUB.ADMIN'));
 baseline=fixture('baseline');
 await writeFile(`${output}/recursos-temporales.json`,JSON.stringify({prefix,service:'helpdesk',baseline,cleanupPending:true},null,2));
 await step('W01 Crear plantilla temporal desde la interfaz real',async()=>{
  await go('/dev/services/helpdesk/templates');await page.getByRole('button',{name:es.TEMPLATES.CREATE.service,exact:true}).click();
  const modal=page.getByRole('dialog');await modal.getByLabel(es.TEMPLATES.NAME,{exact:true}).fill(prefix);
  await modal.getByLabel(es.TEMPLATES.SLUG,{exact:true}).fill(prefix);
  await modal.locator('textarea').last().fill(JSON.stringify(definition));
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/services/apis/guide-templates/');
  await modal.getByRole('button',{name:es.TEMPLATES.CREATE.service,exact:true}).click();assert.equal((await response).status(),201);
  await modal.waitFor({state:'hidden'});
 });
 await step('W02 Añadir versión real de la plantilla temporal',async()=>{
  await go(`/dev/services/helpdesk/templates/service/${prefix}`);await page.getByRole('button',{name:es.TEMPLATES.ADD_VERSION,exact:true}).click();
  const modal=page.getByRole('dialog');await modal.locator('textarea').last().fill(JSON.stringify({secciones:[{...definition.secciones[0],instrucciones:prefix}]}));
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname.includes(`/${prefix}/versions/`));
  await modal.getByRole('button',{name:es.TEMPLATES.ADD_VERSION,exact:true}).click();assert.equal((await response).status(),201);
  await modal.waitFor({state:'hidden'});
 });
 await step('W03 Borrador válido de prueba y lectura de su revisión',async()=>{
  const seeded=fixture('seed-guide');guideId=seeded.guide;
  await go(`/dev/services/helpdesk/guides/${prefix}/revisions/1`);await page.locator('iframe').waitFor();
  assert.match(await page.locator('iframe').getAttribute('srcdoc'),new RegExp(prefix));
 });
 await step('W04 Publicar únicamente el manual temporal desde la interfaz',async()=>{
  await go(`/dev/services/helpdesk/guides/${prefix}`);await openActions();
  await page.getByRole('button',{name:es.GUIDES.ACTIONS.LABEL.publish,exact:true}).click();
  const modal=page.getByRole('dialog');const checks=modal.getByRole('checkbox');assert.equal(await checks.count(),4);
  for(const checkbox of await checks.all())await checkbox.check();
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname===`/services/apis/guides/${guideId}/publish/`);
  await modal.getByRole('button',{name:es.GUIDES.ACTIONS.LABEL.publish,exact:true}).click();assert.equal((await response).status(),200);
  await modal.waitFor({state:'hidden'});assert.equal((await get(`/guides/${guideId}/`)).status,'published');
 });
 for(const action of ['pending','confirm','obsolete'])await step(`W Manual temporal: ${action}`,async()=>{
  await go(`/dev/services/helpdesk/guides/${prefix}`);await openActions();
  await page.getByRole('button',{name:es.GUIDES.ACTIONS.LABEL[action],exact:true}).click();
  const modal=page.getByRole('dialog');await modal.getByRole('textbox').fill(`${prefix}: revisión exclusiva del documento temporal de validación; se elimina al terminar.`);
  await modal.getByRole('button',{name:es.GUIDES.ACTIONS.LABEL[action],exact:true}).click();
  await modal.waitFor({state:'hidden'});
 });
 await step('W05 Entregar ZIP real en merge y esperar al worker',async()=>{
  const zip=fixture('zip');await go('/dev/_documentacion');await page.getByLabel(es.DOCS.FIELD_SERVICE).selectOption('helpdesk');
  await page.getByRole('button',{name:es.DOCS.MODE_MERGE,exact:true}).click();
  await page.getByLabel(es.DOCS.FIELD_ZIP,{exact:true}).setInputFiles({name:`${prefix}.zip`,mimeType:'application/zip',buffer:Buffer.from(zip.zip,'base64')});
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/services/apis/doc-uploads/');
  await page.getByRole('button',{name:es.DOCS.SEND,exact:true}).click();const sent=await response;assert.equal(sent.status(),202);
  uploadId=(await sent.json()).data.regd17_index;
  let upload;const deadline=Date.now()+90000;
  do{upload=await get(`/doc-uploads/${uploadId}/`);if(!['pending','processing'].includes(upload.regd17_status))break;await page.waitForTimeout(1000);}while(Date.now()<deadline);
  assert.equal(upload.regd17_status,'done',`Estado del worker: ${upload.regd17_status}; ${upload.regd17_error||''}`);
  assert.equal(upload.regd17_report.notes.created,1);assert.equal(upload.regd17_report.notes.updated,0);
  await page.getByRole('button',{name:es.DOCS.SEE_REPORT,exact:true}).waitFor();
 });
 await step('W06 Emitir, rotar y revocar sólo un token temporal',async()=>{
  const created=await post('/tokens/',{service:'helpdesk',environment:prefix,label:prefix});tokenIds.add(created.regd4_index);
  const rotated=await post(`/tokens/${created.regd4_index}/rotate/`,{});tokenIds.add(rotated.regd4_index);
  assert.ok(created.token!==rotated.token,'La rotación debe cambiar el secreto temporal');
  const revoked=await post(`/tokens/${rotated.regd4_index}/revoke/`,{});assert.equal(revoked.is_active,false);
  const tokens=await get('/tokens/?service=helpdesk&include_revoked=true');
  for(const id of tokenIds)assert.equal(tokens.find(token=>token.regd4_index===id).is_active,false);
 });
}catch(error){console.log('FAIL '+error.message);if(!results.some(result=>result.status==='failed'))results.push({name:'Preparación de escenarios reales',status:'failed',error:error.message});}
finally{
 try{
  cleanup=fixture('cleanup');await writeFile(`${output}/recursos-temporales.json`,JSON.stringify({prefix,service:'helpdesk',baseline,cleanup,cleanupPending:false},null,2));
  assert.deepEqual(cleanup.snapshot,baseline.snapshot,'Cambió alguna fila preexistente de helpdesk; revisar fingerprints sin restaurar automáticamente.');
  results.push({name:'W07 Limpieza completa y datos preexistentes sin cambios',status:'passed'});console.log('PASS W07 Limpieza completa y datos preexistentes sin cambios');
 }catch(error){results.push({name:'W07 Limpieza y conservación de datos previos',status:'failed',error:error.message});console.log('FAIL limpieza: '+error.message);}
 await page.close();await browser.close();
 const report={generatedAt:new Date().toISOString(),scope:'Backend y worker reales. Cuenta administradora autorizada por el usuario; sólo nuevos recursos identificados por prefijo en helpdesk. No se rota el token personal ni tokens preexistentes.',prefix,passed:results.filter(result=>result.status==='passed').length,failed:results.filter(result=>result.status==='failed').length,results,cleanupComplete:Boolean(cleanup)&&Object.values(cleanup.remaining).every(count=>count===0)};
 await writeFile(`${output}/escrituras-reales.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,failed:report.failed,cleanupComplete:report.cleanupComplete}));process.exitCode=report.failed?1:0;
}
