import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
import { nav, navState, renderShell } from './shell.mjs';
import { previewHtml } from './home.mjs';
const routes=JSON.parse(readFileSync(new URL('./route-fixture.json',import.meta.url))).routes;
assert.equal(routes.length,30);
assert.equal(new Set(routes).size,30);
assert.ok(nav.every(([href])=>routes.includes(href)));
for(const route of routes){
  const active=nav.filter(([href])=>navState(route,href));
  assert.equal(active.length,1,'Exactly one active nav family: '+route);
}
assert.throws(()=>renderShell({path:'/'}));
const css=readFileSync(new URL('./shell.css',import.meta.url));
const image=readFileSync(new URL('../public/AQR_How_It_Works_Banner-1024.webp',import.meta.url));
const server=createServer((req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end(previewHtml);}
  else if(req.url==='/migration-preview/shell.css'){res.setHeader('Content-Type','text/css');res.end(css);}
  else if(req.url==='/AQR_How_It_Works_Banner-1024.webp'){res.setHeader('Content-Type','image/webp');res.end(image);}
  else {res.statusCode=404;res.end('Preview only');}
});
await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',resolve)});
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--no-sandbox']});
try {
  for (const [name,width,height] of [['desktop',1440,1000],['chromebook',1366,768],['mobile',390,844],['narrow',320,720]]) {
    const context=await browser.newContext({javaScriptEnabled:false,viewport:{width,height}});
    const page=await context.newPage();
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('main').count(),1);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
    assert.equal(await page.locator('script').count(),0);
    assert.ok(await page.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),'image loaded');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow');
    const compact=width<=1100;
    const primary=page.locator('nav[aria-label="Primary navigation"]');
    assert.equal(await primary.locator('.site-nav-inner').isVisible(),!compact);
    if(compact){
      assert.ok(await primary.locator('summary').isVisible());
      await primary.locator('summary').focus();
      await page.keyboard.press('Enter');
      assert.ok(await primary.locator('details').evaluate(d=>d.open),'keyboard operable without JS');
      assert.equal(await primary.locator('details a:visible').count(),nav.length);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' menu overflow');
      await page.keyboard.press('Enter');
      assert.equal(await primary.locator('details').evaluate(d=>d.open),false);
    } else assert.equal(await primary.locator('.site-nav-inner a:visible').count(),nav.length);
    const hrefs=await page.locator('a[href^="/"]').evaluateAll(a=>a.map(x=>x.getAttribute('href')));
    assert.ok(hrefs.every(href=>routes.includes(href)),name+' route targets');
    await page.keyboard.press('Tab');
    if(name==='desktop'||name==='mobile') await page.screenshot({path:new URL('../'+name+'.png',import.meta.url).pathname,fullPage:true});
    await context.close();
    console.log('PASS',name,'JS-off, menu, real image, no overflow, known route links');
  }
} finally {await browser.close();await new Promise(r=>server.close(r))}
console.log('PASS prototype only; production routes, security, interactive applications and deploy are not tested by this fixture.');
