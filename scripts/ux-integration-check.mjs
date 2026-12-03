/** Comprobaciones de integración con la sesión real de la ventana de validación. Sólo GET. */
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE || path.join(tmpdir(), 'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser = await chromium.connectOverCDP(process.env.UX_CDP_URL || 'http://127.0.0.1:19222');
const context = browser.contexts()[0];
const origin = process.env.APP_URL || 'http://10.44.1.196:5174';
const output = 'docs/ux/fase-7';
await mkdir(`${output}/capturas`, { recursive: true });
const page = await context.newPage();
const results = [], errors = [], responses = [];
page.setDefaultTimeout(12000);
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { const url = new URL(response.url()); if (url.pathname.startsWith('/services/apis/')) responses.push({ path: url.pathname, status: response.status() }); });
async function check(name, run) { try { await run(); results.push({name,status:'passed'}); console.log('PASS '+name); } catch(error) { results.push({name,status:'failed',error:error.message}); console.log('FAIL '+name+': '+error.message); } }
async function get(resource) {
 const response = await context.request.get(origin + '/services/apis' + resource);
 assert.match(response.headers()['content-type'] || '', /application\/json/, `Respuesta no JSON en ${resource.split('?')[0]}: HTTP ${response.status()}`);
 const body = await response.json(); return {status:response.status(),data:body.data};
}
const me = await get('/auth/me/');
assert.equal(me.data?.authenticated, true, 'La ventana necesita una sesión real antes de validar.');
const session = { authenticated: me.data.authenticated, status: me.data.status, permissions: me.data.permissions, serviceCount:Object.keys(me.data.services||{}).length };
await check('R01 Sesión real de Keycloak y perfil aprobado', async()=> { assert.equal(me.status,200); assert.equal(me.data.status,'approved'); });
const services = await get('/services/');
const records = Array.isArray(services.data) ? services.data : services.data?.results || [];
await check('R02 Catálogo real autorizado', async()=> { assert.equal(services.status,200); assert.ok(records.length>0); });
const service = records.find(item=>item.reg_slug==='helpdesk') || records[0];
const slug = service?.reg_slug;
const env = process.env.UX_ENV || 'dev';
for (const [name,resource] of [
 ['R03 Grafo real',`/graph/?environment=${env}&since_days=7&min_calls=0`],['R04 Salud real',`/health/?environment=${env}`],
 ['R05 Notas reales','/notes/'],['R06 Manuales reales',`/guides/?environment=${env}&limit=50`],
 ['R07 Plantillas reales',`/guide-templates/?service=${encodeURIComponent(slug)}`],['R08 Historial real','/doc-uploads/'],
 ['R09 Cobertura real',`/doc-status/?environment=${env}`],['R10 Escritores reales','/mcp-writers/'],['R11 Panel de accesos real','/access/users/'],
]) await check(name, async()=> { const response=await get(resource); assert.equal(response.status,200); assert.notEqual(response.data,undefined); });
const endpoints=await get(`/services/${encodeURIComponent(slug)}/endpoints/?environment=${env}`);
const endpointRecords=Array.isArray(endpoints.data)?endpoints.data:endpoints.data?.results||[];
const endpoint=endpointRecords[0];
if(endpoint) await check('R12 Detalle y consumidores reales',async()=>{assert.equal((await get(`/endpoints/${endpoint.regd3_index}/`)).status,200);assert.equal((await get(`/endpoints/${endpoint.regd3_index}/consumers/`)).status,200);});
const screens=[['servicios',`/${env}/services`],['servicio',`/${env}/services/${slug}`],['modulos',`/${env}/technical?section=modules`],['manuales',`/${env}/guides`],['plantillas',`/${env}/templates?service=${slug}`],['gestion',`/${env}/_documentacion`],['accesos',`/${env}/_accesos`]];
if(endpoint) screens.push(['endpoint',`/${env}/services/${slug}/endpoints/${endpoint.regd3_index}`]);
for(const width of [390,768,1440]) for(const [name,route] of screens) await check(`R visual ${name} ${width}px`,async()=>{
 await page.setViewportSize({width,height:1000}); await page.goto(`${origin}/#${route}`,{waitUntil:'domcontentloaded'});
 await page.locator('#hub-main').waitFor(); await page.waitForTimeout(1000);
 const dimensions=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(dimensions.scroll<=dimensions.width+1,JSON.stringify(dimensions)); assert.equal(await page.getByRole('main').count(),1);
 assert.equal(await page.locator('#hub-main').getByText('Tu acceso está pendiente',{exact:true}).count(),0);
 await page.screenshot({path:`${output}/capturas/real-${name}-${width}.png`,fullPage:true});
});
await check('R13 Sin excepciones JavaScript',async()=>assert.deepEqual(errors,[]));
await check('R14 Sin fallos HTTP 5xx en pantallas reales',async()=>assert.deepEqual(responses.filter(response=>response.status>=500),[]));
const report={generatedAt:new Date().toISOString(),scope:'Backend real y sesión corporativa de Keycloak; sólo consultas GET, sin modificar recursos ni permisos.',session,serviceCount:records.length,endpointCount:endpointRecords.length,passed:results.filter(r=>r.status==='passed').length,failed:results.filter(r=>r.status==='failed').length,results,errors,responses};
await writeFile(`${output}/integracion-real.json`,JSON.stringify(report,null,2));
await page.close(); await browser.close(); console.log(JSON.stringify({passed:report.passed,failed:report.failed}));process.exitCode=report.failed?1:0;
