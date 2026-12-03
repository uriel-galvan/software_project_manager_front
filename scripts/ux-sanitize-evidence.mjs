/** Oculta parámetros sensibles que Playwright puede incluir en errores de navegación. */
import {readdir,readFile,writeFile} from 'node:fs/promises';
const directory='docs/ux/fase-7';
function sanitize(value){
 if(typeof value==='string')return value.replace(/([?&](?:id_token_hint|code|state|nonce|session_state)=)[^&\s"\\]+/g,'$1[redactado]');
 if(Array.isArray(value))return value.map(sanitize);
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,sanitize(item)]));
 return value;
}
for(const name of await readdir(directory))if(name.endsWith('.json')){
 const file=`${directory}/${name}`;const original=await readFile(file,'utf8');
 const clean=JSON.stringify(sanitize(JSON.parse(original)),null,2)+'\n';
 if(clean!==original)await writeFile(file,clean);
}
console.log('Evidencia revisada: parámetros de autenticación ocultos.');
