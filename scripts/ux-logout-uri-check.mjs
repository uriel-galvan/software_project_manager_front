/** Diagnostica coincidencia exacta del retorno, sin tokens ni sesión corporativa. */
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
const {request}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const context=await request.newContext();
const results=[];
for(const uri of ['http://10.44.1.196:5174/','http://10.44.1.196:5174']){
 const url='https://keycloak.ascend.serviacero.com/realms/serviacero/protocol/openid-connect/logout?'+new URLSearchParams({client_id:'ASCEND_ApiDocs',post_logout_redirect_uri:uri});
 const response=await context.get(url,{maxRedirects:0,headers:{'Cache-Control':'no-cache'}});
 const text=await response.text();
 results.push({uri,status:response.status(),invalidRedirect:/Invalid redirect uri/i.test(text)});
}
await context.dispose();
await writeFile('docs/ux/fase-7/uri-logout.json',JSON.stringify({generatedAt:new Date().toISOString(),results},null,2));
console.log(JSON.stringify(results));
