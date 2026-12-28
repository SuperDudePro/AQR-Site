import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nav, navState, renderShell } from './shell.mjs';
import { previewHtml } from './home.mjs';
const { routes, baseline, sitemapBlob } = JSON.parse(readFileSync(new URL('./route-fixture.json',import.meta.url)));
test('pin 30 distinct existing routes and resolve exactly one navigation family',()=>{
  assert.equal(baseline,'918efd0262022ac79547aff85dd195b521cc4d24');
  assert.equal(sitemapBlob,'89ca21e1755ddd81ebbfa64a0aa0e7045d0972ff');
  assert.equal(routes.length,30);
  assert.equal(new Set(routes).size,30);
  assert.ok(nav.every(([href])=>routes.includes(href)));
  for(const path of routes) assert.equal(nav.filter(([href])=>navState(path,href)).length,1,path);
});
test('preview is not indexable and has one main, H1, canonical and no client scripts',()=>{
  assert.match(previewHtml,/<meta name="robots" content="noindex,nofollow">/);
  assert.equal((previewHtml.match(/<main\b/g)||[]).length,1);
  assert.equal((previewHtml.match(/<h1\b/g)||[]).length,1);
  assert.equal((previewHtml.match(/rel="canonical"/g)||[]).length,1);
  assert.doesNotMatch(previewHtml,/<script\b/);
  assert.match(previewHtml,/<details class="site-nav-mobile">/);
  assert.match(previewHtml,/<a class="skip-link" href="#main-content">/);
  assert.match(previewHtml,/<main id="main-content" tabindex="-1">/);
});
test('homepage links resolve against pinned sitemap; existing tools showcased',()=>{
  const actual=[...previewHtml.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)].map(m=>m[1]);
  assert.ok(actual.every(href=>routes.includes(href)));
  for(const href of ['/grade-tracker','/vocabulary/arcade','/data-detective','/resources','/classroom-posters','/contact']) assert.ok(actual.includes(href),href);
  assert.match(previewHtml,/src="\/AQR_How_It_Works_Banner-1024.webp"/);
  assert.doesNotMatch(previewHtml,/student testimonial/i);
});
test('active breadcrumb family semantics and escaping are explicit',()=>{
  assert.equal(navState('/vocabulary/arcade','/vocabulary'),'location');
  assert.equal(navState('/grade-tracker/','/grade-tracker'),'page');
  assert.equal(navState('/quarter-4','/course-overview'),'location');
  assert.equal(navState('/data-detective','/resources'),'location');
  const html=renderShell({path:'/vocabulary/arcade',title:'<x>',description:'"&',mainHtml:'<p>Trusted content</p>'});
  assert.match(html,/<title>&lt;x&gt;<\/title>/);
  assert.match(html,/content="&quot;&amp;"/);
  assert.match(html,/href="\/vocabulary" aria-current="location"/);
  assert.throws(()=>renderShell({path:'/'}));
});
