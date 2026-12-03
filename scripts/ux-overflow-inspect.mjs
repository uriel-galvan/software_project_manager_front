import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(path.join(tmpdir(),'api-hub-ux-test-tools/node_modules/playwright/index.mjs')));
const browser=await chromium.connectOverCDP('http://127.0.0.1:19222');
const page=await browser.contexts()[0].newPage();
await page.setViewportSize({width:390,height:1000});
await page.goto('http://10.44.1.196:5174/#/dev/_documentacion',{waitUntil:'domcontentloaded'});
await page.locator('#hub-main').waitFor();
await page.waitForTimeout(1000);
console.log(JSON.stringify(await page.evaluate(()=>[...document.querySelectorAll('body *')].map(element=>({
 tag:element.tagName,classes:element.className,left:element.getBoundingClientRect().left,right:element.getBoundingClientRect().right,width:element.clientWidth,scroll:element.scrollWidth,
})).filter(element=>element.right>document.documentElement.clientWidth+1).slice(0,30)),null,2));
await page.screenshot({path:'docs/ux/fase-7/capturas/fallo-gestion-real-390.png',fullPage:true,mask:[page.locator('.cp-banner>span') ]});
await page.close();
await browser.close();
