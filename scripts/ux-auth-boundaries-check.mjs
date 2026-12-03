/** Comprobación anónima real, sin reutilizar la sesión de la persona. */
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFile,mkdir} from 'node:fs/promises';
const {request}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE||path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const context=await request.newContext({baseURL:process.env.APP_URL||'http://10.44.1.196:5174'});
const results=[];
async function test(name,run){try{await run();results.push({name,status:'passed'});console.log('PASS '+name);}catch(error){results.push({name,status:'failed',error:error.message});console.log('FAIL '+name+': '+error.message);}}
await test('B01 Sesión anónima identificada sin acceso',async()=>{
 const response=await context.get('/services/apis/auth/me/');assert.equal(response.status(),200);
 assert.equal((await response.json()).data.authenticated,false);
});
for(const resource of ['/services/','/notes/','/guides/','/guide-templates/','/doc-uploads/','/mcp-writers/','/access/users/'])await test(`B Denegación anónima ${resource}`,async()=>{
 const response=await context.get('/services/apis'+resource);
 assert.ok([401,403].includes(response.status()),`HTTP ${response.status()}`);
});
await test('B02 Callback sin estado válido no crea sesión',async()=>{
 const response=await context.get('/services/apis/auth/keycloak/callback/?code=fixture-invalid&state=fixture-invalid',{maxRedirects:0});
 assert.ok([302,303].includes(response.status()));
 const target=new URL(response.headers().location);
 assert.equal(target.searchParams.get('login_error'),'invalid_state');
 const me=await context.get('/services/apis/auth/me/');assert.equal((await me.json()).data.authenticated,false);
});
await test('B03 Login web redirige al proveedor configurado',async()=>{
 const response=await context.get('/services/apis/auth/keycloak/login/?next=%2F%23%2Fdev%2Fservices',{maxRedirects:0});
 assert.ok([302,303].includes(response.status()));
 const target=new URL(response.headers().location);
 assert.equal(target.protocol,'https:');assert.ok(target.pathname.includes('/protocol/openid-connect/auth'));
 assert.equal(target.searchParams.get('client_id'),'ASCEND_ApiDocs');
 assert.equal(target.searchParams.get('code_challenge_method'),'S256');
});
await context.dispose();await mkdir('docs/ux/fase-7',{recursive:true});
const report={generatedAt:new Date().toISOString(),scope:'Backend real sin sesión. Sólo GET y handshake de login en contexto aislado, sin completar credenciales.',passed:results.filter(r=>r.status==='passed').length,failed:results.filter(r=>r.status==='failed').length,results};
await writeFile('docs/ux/fase-7/limites-autenticacion.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({passed:report.passed,failed:report.failed}));process.exitCode=report.failed?1:0;
